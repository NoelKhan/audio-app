import mongoose, { Schema } from 'mongoose';

interface IEndedLogin {
  _id: string; // The login's own id (jti)
  expiresAt: Date;
}

/** Logins ended by signing out. Each is kept until it would have run out anyway; then MongoDB removes it. */
const EndedLoginSchema = new Schema<IEndedLogin>({
  _id: { type: String, required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
});

export default mongoose.model<IEndedLogin>('EndedLogin', EndedLoginSchema);
