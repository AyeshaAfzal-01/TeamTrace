import { googleApis } from '../config/google.js';

// Drive Activity returns recorded actions, not a guaranteed keystroke-by-keystroke
// history. Actor identities may be opaque person resource IDs, so we preserve the
// raw actor data instead of guessing which team member performed an action.
export async function fetchDocumentActivity(auth, documentId) {
  const { driveActivity } = googleApis(auth);
  const response = await driveActivity.activity.query({
    requestBody: {
      itemName: `items/${documentId}`,
      pageSize: 100
    }
  });

  return (response.data.activities || []).map(activity => ({
    timestamp: activity.timestamp || activity.timeRange?.endTime || null,
    actors: activity.actors || [],
    actions: activity.actions || [],
    targets: activity.targets || []
  }));
}
