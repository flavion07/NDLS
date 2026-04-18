const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    subject: { type: String, required: true },
    topic: { type: String, required: true },
    content: { type: String, default: '' },
    videoPath: { type: String, default: '' },
    pdfPath: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Lesson', lessonSchema);
