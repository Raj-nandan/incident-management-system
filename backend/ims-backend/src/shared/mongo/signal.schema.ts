import { Schema, model, Document, Model, Connection } from 'mongoose';

export interface ISignal extends Document {
  incidentId: string;
  componentId: string;
  type: string;
  message: string;
  severity: string;
  timestamp: Date;
  raw: Record<string, any>;
}

const SignalSchema = new Schema<ISignal>(
  {
    incidentId: { type: String, required: true, index: true },
    componentId: { type: String, required: true, index: true },
    type: { type: String, required: true },
    message: { type: String, required: true },
    severity: { type: String, default: 'P2' },
    timestamp: { type: Date, default: Date.now },
    raw: { type: Schema.Types.Mixed },
  },
  { timestamps: true },
);

export function getSignalModel(connection: Connection): Model<ISignal> {
  return connection.model<ISignal>('Signal', SignalSchema);
}
