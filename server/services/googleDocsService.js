import { googleApis } from '../config/google.js';

function extractText(elements = []) {
  let text = '';
  for (const element of elements) {
    if (element.paragraph?.elements) {
      for (const part of element.paragraph.elements) {
        text += part.textRun?.content || '';
      }
    }
    if (element.table?.tableRows) {
      for (const row of element.table.tableRows) {
        for (const cell of row.tableCells || []) {
          text += extractText(cell.content || []);
        }
      }
    }
    if (element.tableOfContents?.content) {
      text += extractText(element.tableOfContents.content);
    }
  }
  return text;
}

export async function fetchGoogleDocument(auth, documentId) {
  const { docs } = googleApis(auth);
  const response = await docs.documents.get({ documentId });
  const doc = response.data;
  const bodyText = extractText(doc.body?.content || []);
  const tabs = (doc.tabs || []).map(tab => ({
    title: tab.tabProperties?.title || '',
    text: extractText(tab.documentTab?.body?.content || [])
  }));

  return {
    documentId: doc.documentId,
    title: doc.title,
    revisionId: doc.revisionId || null,
    text: bodyText + tabs.map(tab => tab.text).join('\n'),
    fetchedAt: new Date().toISOString()
  };
}
