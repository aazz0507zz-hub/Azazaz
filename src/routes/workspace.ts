import { Router, Request, Response } from "express";

const router = Router();

// Helper to get headers with the Google Access Token
const getGoogleHeaders = (token: string) => ({
  Authorization: `Bearer ${token}`,
  "Content-Type": "application/json",
});

// 1. Google Drive Integration: Create a project folder or list files
router.post("/drive/create-folder", async (req: Request, res: Response) => {
  const token = req.headers["x-google-access-token"] as string;
  const { folderName } = req.body;

  if (!token) {
    res.status(401).json({ error: "Missing Google Access Token" });
    return;
  }
  if (!folderName) {
    res.status(400).json({ error: "Folder name is required" });
    return;
  }

  try {
    const response = await fetch("https://www.googleapis.com/drive/v3/files", {
      method: "POST",
      headers: getGoogleHeaders(token),
      body: JSON.stringify({
        name: folderName,
        mimeType: "application/vnd.google-apps.folder",
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Google Drive API error: ${errText}`);
    }

    const data = await response.json();
    res.json({ success: true, folderId: data.id, folderUrl: `https://drive.google.com/drive/folders/${data.id}` });
  } catch (error: any) {
    console.error("Error creating folder in Google Drive:", error);
    res.status(500).json({ error: error.message });
  }
});

// 2. Google Sheets Integration: Create a spreadsheet and export project / tree data
router.post("/sheets/export", async (req: Request, res: Response) => {
  const token = req.headers["x-google-access-token"] as string;
  const { title, headers: sheetHeaders, rows } = req.body;

  if (!token) {
    res.status(401).json({ error: "Missing Google Access Token" });
    return;
  }
  if (!title || !sheetHeaders || !rows) {
    res.status(400).json({ error: "Missing required parameters (title, headers, rows)" });
    return;
  }

  try {
    // Step A: Create Spreadsheet
    const createRes = await fetch("https://sheets.googleapis.com/v4/spreadsheets", {
      method: "POST",
      headers: getGoogleHeaders(token),
      body: JSON.stringify({
        properties: { title },
      }),
    });

    if (!createRes.ok) {
      const errText = await createRes.text();
      throw new Error(`Google Sheets API error (create): ${errText}`);
    }

    const spreadsheet = await createRes.json();
    const spreadsheetId = spreadsheet.spreadsheetId;

    // Step B: Write headers and rows
    const values = [sheetHeaders, ...rows];
    const writeRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A1:append?valueInputOption=USER_ENTERED`,
      {
        method: "POST",
        headers: getGoogleHeaders(token),
        body: JSON.stringify({ values }),
      }
    );

    if (!writeRes.ok) {
      const errText = await writeRes.text();
      throw new Error(`Google Sheets API error (write): ${errText}`);
    }

    res.json({
      success: true,
      spreadsheetId,
      spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
    });
  } catch (error: any) {
    console.error("Error exporting to Google Sheets:", error);
    res.status(500).json({ error: error.message });
  }
});

// 3. Gmail Integration: Send project notification emails
router.post("/gmail/send", async (req: Request, res: Response) => {
  const token = req.headers["x-google-access-token"] as string;
  const { to, subject, body } = req.body;

  if (!token) {
    res.status(401).json({ error: "Missing Google Access Token" });
    return;
  }
  if (!to || !subject || !body) {
    res.status(400).json({ error: "Missing required parameters (to, subject, body)" });
    return;
  }

  try {
    // Construct MIME email message
    const utf8Subject = `=?utf-8?B?${Buffer.from(subject).toString("base64")}?=`;
    const emailParts = [
      `To: ${to}`,
      "Content-Type: text/html; charset=utf-8",
      "MIME-Version: 1.0",
      `Subject: ${utf8Subject}`,
      "",
      body,
    ];
    const email = emailParts.join("\r\n");
    const safeBase64 = Buffer.from(email)
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

    const response = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
      method: "POST",
      headers: getGoogleHeaders(token),
      body: JSON.stringify({ raw: safeBase64 }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gmail API error: ${errText}`);
    }

    const data = await response.json();
    res.json({ success: true, messageId: data.id });
  } catch (error: any) {
    console.error("Error sending Gmail:", error);
    res.status(500).json({ error: error.message });
  }
});

// 4. Google Slides Integration: Generate a brief presentation
router.post("/slides/generate", async (req: Request, res: Response) => {
  const token = req.headers["x-google-access-token"] as string;
  const { title, subtitle, slidesData } = req.body;

  if (!token) {
    res.status(401).json({ error: "Missing Google Access Token" });
    return;
  }

  try {
    // Step A: Create Presentation
    const createRes = await fetch("https://slides.googleapis.com/v1/presentations", {
      method: "POST",
      headers: getGoogleHeaders(token),
      body: JSON.stringify({ title }),
    });

    if (!createRes.ok) {
      const errText = await createRes.text();
      throw new Error(`Google Slides API error (create): ${errText}`);
    }

    const presentation = await createRes.json();
    const presentationId = presentation.presentationId;
    const firstSlideId = presentation.slides[0].objectId;

    // Step B: Set Title Slide text
    const requests: any[] = [
      {
        insertText: {
          objectId: firstSlideId,
          text: `${title}\n${subtitle || ""}`,
        },
      },
    ];

    // For other slides, we can append slide structures and add text
    if (slidesData && Array.isArray(slidesData)) {
      slidesData.forEach((slide, index) => {
        const pageId = `slide_page_${index + 1}`;
        requests.push(
          {
            createSlide: {
              objectId: pageId,
              insertionIndex: index + 1,
            } as any,
          },
          {
            insertText: {
              objectId: pageId,
              text: `${slide.title || ""}\n\n${slide.body || ""}`,
            },
          }
        );
      });
    }

    const updateRes = await fetch(`https://slides.googleapis.com/v1/presentations/${presentationId}:batchUpdate`, {
      method: "POST",
      headers: getGoogleHeaders(token),
      body: JSON.stringify({ requests }),
    });

    if (!updateRes.ok) {
      const errText = await updateRes.text();
      throw new Error(`Google Slides API error (update): ${errText}`);
    }

    res.json({
      success: true,
      presentationId,
      presentationUrl: `https://docs.google.com/presentation/d/${presentationId}/edit`,
    });
  } catch (error: any) {
    console.error("Error generating Google Slides:", error);
    res.status(500).json({ error: error.message });
  }
});

// 5. Google Docs Integration: Generate project documentation
router.post("/docs/generate", async (req: Request, res: Response) => {
  const token = req.headers["x-google-access-token"] as string;
  const { title, bodyContent } = req.body;

  if (!token) {
    res.status(401).json({ error: "Missing Google Access Token" });
    return;
  }

  try {
    // Step A: Create Document
    const createRes = await fetch("https://docs.googleapis.com/v1/documents", {
      method: "POST",
      headers: getGoogleHeaders(token),
      body: JSON.stringify({ title }),
    });

    if (!createRes.ok) {
      const errText = await createRes.text();
      throw new Error(`Google Docs API error (create): ${errText}`);
    }

    const doc = await createRes.json();
    const documentId = doc.documentId;

    // Step B: Write text content
    const requests = [
      {
        insertText: {
          endOfSegmentLocation: {},
          text: `${title}\n\n${bodyContent || ""}`,
        },
      },
    ];

    const updateRes = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`, {
      method: "POST",
      headers: getGoogleHeaders(token),
      body: JSON.stringify({ requests }),
    });

    if (!updateRes.ok) {
      const errText = await updateRes.text();
      throw new Error(`Google Docs API error (update): ${errText}`);
    }

    res.json({
      success: true,
      documentId,
      documentUrl: `https://docs.google.com/document/d/${documentId}/edit`,
    });
  } catch (error: any) {
    console.error("Error generating Google Doc:", error);
    res.status(500).json({ error: error.message });
  }
});

// 6. Google Chat Integration: Send update to space or conversation
router.post("/chat/message", async (req: Request, res: Response) => {
  const token = req.headers["x-google-access-token"] as string;
  const { spaceName, text } = req.body;

  if (!token) {
    res.status(401).json({ error: "Missing Google Access Token" });
    return;
  }
  if (!text) {
    res.status(400).json({ error: "Message text is required" });
    return;
  }

  try {
    // Default fallback to first space if none provided or list spaces
    let spacePath = spaceName;
    if (!spacePath) {
      const listSpaces = await fetch("https://chat.googleapis.com/v1/spaces", {
        headers: getGoogleHeaders(token),
      });
      if (listSpaces.ok) {
        const listData = await listSpaces.json();
        if (listData.spaces && listData.spaces.length > 0) {
          spacePath = listData.spaces[0].name;
        }
      }
    }

    if (!spacePath) {
      res.json({ success: false, error: "لا توجد مساحات دردشة متاحة لإرسال الرسالة. الرجاء إنشاء مساحة دردشة أولاً." });
      return;
    }

    const response = await fetch(`https://chat.googleapis.com/v1/${spacePath}/messages`, {
      method: "POST",
      headers: getGoogleHeaders(token),
      body: JSON.stringify({ text }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Google Chat API error: ${errText}`);
    }

    const data = await response.json();
    res.json({ success: true, messageId: data.name, spaceName: spacePath });
  } catch (error: any) {
    console.error("Error sending Google Chat message:", error);
    res.status(500).json({ error: error.message });
  }
});

// 7. Google Tasks Integration: Sync a task to Google Tasks
router.post("/tasks/sync", async (req: Request, res: Response) => {
  const token = req.headers["x-google-access-token"] as string;
  const { title, notes, due } = req.body;

  if (!token) {
    res.status(401).json({ error: "Missing Google Access Token" });
    return;
  }
  if (!title) {
    res.status(400).json({ error: "Task title is required" });
    return;
  }

  try {
    // Get default tasklist (@default)
    const response = await fetch("https://tasks.googleapis.com/tasks/v1/lists/@default/tasks", {
      method: "POST",
      headers: getGoogleHeaders(token),
      body: JSON.stringify({
        title,
        notes: notes || "",
        due: due || undefined,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Google Tasks API error: ${errText}`);
    }

    const data = await response.json();
    res.json({ success: true, taskId: data.id, taskUrl: "https://mail.google.com/tasks/canvas" });
  } catch (error: any) {
    console.error("Error syncing to Google Tasks:", error);
    res.status(500).json({ error: error.message });
  }
});

// 8. Google Meet Integration: Create a Google Meet conference in Google Calendar
router.post("/meet/create", async (req: Request, res: Response) => {
  const token = req.headers["x-google-access-token"] as string;
  const { summary, description, startDateTime, endDateTime } = req.body;

  if (!token) {
    res.status(401).json({ error: "Missing Google Access Token" });
    return;
  }

  try {
    const calendarEvent = {
      summary: summary || "اجتماع مراجعة المشروع المناخي",
      description: description || "جلسة مراجعة لمشاريع زراعة الأشجار وتخفيض درجات الحرارة",
      start: {
        dateTime: startDateTime || new Date(Date.now() + 3600000).toISOString(), // 1 hour from now
        timeZone: "Asia/Riyadh",
      },
      end: {
        dateTime: endDateTime || new Date(Date.now() + 7200000).toISOString(), // 2 hours from now
        timeZone: "Asia/Riyadh",
      },
      conferenceData: {
        createRequest: {
          requestId: `meet-${Date.now()}`,
          conferenceSolutionKey: {
            type: "hangoutsMeet",
          },
        },
      },
    };

    const response = await fetch(
      "https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1",
      {
        method: "POST",
        headers: getGoogleHeaders(token),
        body: JSON.stringify(calendarEvent),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Google Calendar (Meet) API error: ${errText}`);
    }

    const data = await response.json();
    const meetLink = data.conferenceData?.entryPoints?.find((ep: any) => ep.entryPointType === "video")?.uri || null;

    res.json({
      success: true,
      eventId: data.id,
      calendarEventUrl: data.htmlLink,
      meetLink,
    });
  } catch (error: any) {
    console.error("Error creating Google Meet link:", error);
    res.status(500).json({ error: error.message });
  }
});

// 9. Google Forms Integration: Create a simple municipal feedback form
router.post("/forms/create", async (req: Request, res: Response) => {
  const token = req.headers["x-google-access-token"] as string;
  const { title, description } = req.body;

  if (!token) {
    res.status(401).json({ error: "Missing Google Access Token" });
    return;
  }

  try {
    // Step A: Create Form
    const createRes = await fetch("https://forms.googleapis.com/v1/forms", {
      method: "POST",
      headers: getGoogleHeaders(token),
      body: JSON.stringify({
        info: {
          title: title || "استبيان رضا المواطنين عن التدخلات المناخية",
          documentTitle: title || "استبيان رضا المواطنين عن التدخلات المناخية",
        },
      }),
    });

    if (!createRes.ok) {
      const errText = await createRes.text();
      throw new Error(`Google Forms API error (create): ${errText}`);
    }

    const form = await createRes.json();
    const formId = form.formId;

    // Step B: Add items/questions to Form
    const requests = {
      requests: [
        {
          createItem: {
            item: {
              title: "ما هو مدى رضاك العام عن جودة التظليل وزراعة الأشجار في الحي الخاص بك؟",
              description: "يرجى الاختيار من 1 إلى 5",
              questionItem: {
                question: {
                  required: true,
                  choiceQuestion: {
                    type: "RADIO",
                    options: [{ value: "1 (ضعيف جداً)" }, { value: "2" }, { value: "3" }, { value: "4" }, { value: "5 (ممتاز جداً)" }],
                  },
                },
              },
            },
            location: { index: 0 },
          },
        },
        {
          createItem: {
            item: {
              title: "اكتب لنا اقتراحاتك لتحسين الغطاء النباتي وتخفيف بؤر الحرارة في حائل:",
              questionItem: {
                question: {
                  required: false,
                  textQuestion: { paragraph: true },
                },
              },
            },
            location: { index: 1 },
          },
        },
      ],
    };

    const updateRes = await fetch(`https://forms.googleapis.com/v1/forms/${formId}:batchUpdate`, {
      method: "POST",
      headers: getGoogleHeaders(token),
      body: JSON.stringify(requests),
    });

    if (!updateRes.ok) {
      const errText = await updateRes.text();
      throw new Error(`Google Forms API error (update): ${errText}`);
    }

    res.json({
      success: true,
      formId,
      formUrl: `https://docs.google.com/forms/d/${formId}/edit`,
      responderUrl: `https://docs.google.com/forms/d/e/${formId}/viewform`,
    });
  } catch (error: any) {
    console.error("Error creating Google Form:", error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
