// Utility for sending SMS via Africa's Talking
export async function sendSms(to: string, message: string) {
  console.log(`Sending SMS to ${to}: ${message}`);
  // Africa's Talking API integration would go here
  return { success: true, message: 'SMS sent (simulated)' };
}
