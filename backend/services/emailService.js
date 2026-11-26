/**
 * Shared transactional email helper using Brevo (sib-api-v3-sdk).
 * Returns true if delivered, false if unconfigured or delivery failed.
 */
exports.sendTransactionalEmail = async ({ to, subject, textContent, params }) => {
   if (!process.env.API_KEY || !process.env.SENDER_EMAIL) {
      return false;
   }

   const Sib = require("sib-api-v3-sdk");
   const client = Sib.ApiClient.instance;
   client.authentications["api-key"].apiKey = process.env.API_KEY;
   const tranEmailApi = new Sib.TransactionalEmailsApi();

   await tranEmailApi.sendTransacEmail({
      sender: {
         email: process.env.SENDER_EMAIL,
         name: process.env.SENDER_NAME || "EasyKhata Support",
      },
      to: Array.isArray(to) ? to : [{ email: to }],
      subject,
      textContent,
      ...(params ? { params } : {}),
   });

   return true;
};
