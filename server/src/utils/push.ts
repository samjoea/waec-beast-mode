// Utility for sending Expo Push Notifications
export async function sendPushNotification(expoPushToken: string, title: string, body: string) {
  console.log(`Sending push notification to ${expoPushToken}: ${title} - ${body}`);
  // Expo Push Notification API integration would go here
  // Example: fetch('https://exp.host/--/api/v2/push/send', ...)
  return { success: true, message: 'Push notification sent (simulated)' };
}
