export interface AuditEvent {
  _id: string;
  actorId?: string;
  actorName: string;
  actorRole: 'student' | 'teacher' | 'admin' | 'system';
  action: string;
  entityType: string;
  entityLabel: string;
  details: string;
  severity: 'low' | 'medium' | 'high';
  createdAt: string;
  updatedAt: string;
}
