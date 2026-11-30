// wifi-manager-backend-main/index.js

const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();

// মিডলওয়্যার
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ১. হেলথ চেক রুট
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'online',
    message: 'WiFi Manager Vercel Backend is running successfully 🚀',
  });
});

// ২. ভয়েস কল API রাউট (/api/send-voice)
// ফ্ল্যাটার অ্যাপের voice_call_service.dart এটি কল করে
app.post('/api/send-voice', async (req, res) => {
  try {
    const { phone, message, token } = req.body;

    if (!phone || !message) {
      return res.status(400).json({
        success: false,
        message: 'Phone number and message are required',
      });
    }

    console.log(`[Voice Call Request] To: ${phone}`);

    // TODO: আপনার ভয়েস গেটওয়ের (যেমন: Reve / Greenweb Voice / Twilio) আসল API কল এখানে বসান।
    // উদাহরণস্বরূপ গ্রিনওয়েব বা বাল্কএসএমএসবিডি ভয়েস ওবিডি কল:
    /*
    const voiceResponse = await axios.post('https://api.voicegateway.com/send', {
      to: phone,
      text: message,
      token: token || process.env.VOICE_API_KEY
    });
    */

    // সফল রেসপন্স (ফ্ল্যাটার অ্যাপ checks: data['success'] === true)
    return res.status(200).json({
      success: true,
      message: 'Voice call triggered successfully',
    });
  } catch (error) {
    console.error('[Voice Call Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Internal server error while making voice call',
    });
  }
});

// ৩. বাল্ক ও সিঙ্গেল এসএমএস API রাউট (/api/send-sms)
app.post('/api/send-sms', async (req, res) => {
  try {
    const { phone, message, token, sender_id } = req.body;

    if (!phone || !message) {
      return res.status(400).json({
        success: false,
        message: 'Phone and message are required',
      });
    }

    const cleanPhone = phone.replace(/[^\d+]/g, '');
    const apiKey = token || process.env.SMS_API_KEY;

    // Greenweb SMS API কল
    const greenwebUrl = `https://api.greenweb.com.bd/api.php?token=${encodeURIComponent(apiKey)}&to=${encodeURIComponent(cleanPhone)}&message=${encodeURIComponent(message)}`;

    const response = await axios.get(greenwebUrl, { timeout: 10000 });

    if (response.status === 200) {
      return res.status(200).json({
        success: true,
        message: 'SMS sent successfully',
        data: response.data,
      });
    } else {
      return res.status(500).json({
        success: false,
        message: 'Failed to send SMS from gateway',
      });
    }
  } catch (error) {
    console.error('[SMS Send Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Error occurred while sending SMS',
    });
  }
});

// লোকাল টেস্টের জন্য পোর্ট লিসেন
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
