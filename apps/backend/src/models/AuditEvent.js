const mongoose = require('mongoose');

const auditEventSchema = new mongoose.Schema(
  {
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
    actorName: { type: String, required: true },
    actorRole: { type: String, enum: ['student', 'teacher', 'admin', 'system'], required: true },
    action: { type: String, required: true },
    entityType: { type: String, required: true },
    entityLabel: { type: String, required: true },
    details: { type: String, default: '' },
    severity: { type: String, enum: ['low', 'medium', 'high'], default: 'low' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AuditEvent', auditEventSchema);
