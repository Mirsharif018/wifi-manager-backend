// wifi-manager-backend-main/index.js

const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.status(200).json({ status: 'online', gateway: 'BulkSMSDhaka Integrated 🚀' });
});

// ১. Bulk SMS Dhaka - টেক্সট SMS পাঠানো (/api/send-sms)
app.post('/api/send-sms', async (req, res) => {
  try {
    const { phone, message, token, callerID } = req.body;

    if (!phone || !message) {
      return res.status(400).json({ success: false, message: 'Phone and message required' });
    }

    // ১১ ডিজিট নম্বর তৈরি
    let cleanPhone = phone.replace(/[^\d]/g, '');
    if (cleanPhone.startsWith('8801') && cleanPhone.length === 13) {
      cleanPhone = cleanPhone.substring(2);
    }

    const apiKey = token || process.env.BULKSMS_API_KEY;
    const senderId = callerID || process.env.BULKSMS_CALLER_ID || '1234';

    // Bulk SMS Dhaka SendText API কল
    const apiUrl = `https://bulksmsdhaka.net/api/sendtext?apikey=${encodeURIComponent(apiKey)}&callerID=${encodeURIComponent(senderId)}&number=${encodeURIComponent(cleanPhone)}&message=${encodeURIComponent(message)}`;

    const response = await axios.get(apiUrl, { timeout: 12000 });

    return res.status(200).json({
      success: true,
      message: 'SMS processed by BulkSMSDhaka',
      response: response.data,
    });
  } catch (error) {
    console.error('[SMS Error]:', error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
});

// ২. Bulk SMS Dhaka - ভয়েস SMS কল (/api/send-voice)
app.post('/api/send-voice', async (req, res) => {
  try {
    const { phone, voicecode, title, token } = req.body;

    if (!phone) {
      return res.status(400).json({ success: false, message: 'Phone is required' });
    }

    // ভয়েস কলের জন্য ৮৮ সহ নম্বর
    let cleanPhone = phone.replace(/[^\d]/g, '');
    if (cleanPhone.startsWith('01') && cleanPhone.length === 11) {
      cleanPhone = '88' + cleanPhone;
    }

    const apiKey = token || process.env.BULKSMS_API_KEY;
    const vCode = voicecode || process.env.BULKSMS_VOICE_CODE; // অ্যাডমিন থেকে নেওয়া অডিও কোড
    const campaignTitle = title || 'Bill Reminder';

    const apiUrl = `https://bulksmsdhaka.net/api/voice?apikey=${encodeURIComponent(apiKey)}&numbers=${encodeURIComponent(cleanPhone)}&voicecode=${encodeURIComponent(vCode)}&title=${encodeURIComponent(campaignTitle)}`;

    const response = await axios.get(apiUrl, { timeout: 12000 });

    return res.status(200).json({
      success: true,
      message: 'Voice SMS triggered successfully',
      response: response.data,
    });
  } catch (error) {
    console.error('[Voice Error]:', error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server on port ${PORT}`));

module.exports = app;
