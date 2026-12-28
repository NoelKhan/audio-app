import type { Types } from 'mongoose';
import { isValidObjectId } from 'mongoose';

import { HttpError } from '../http';
import AudioFile from '../models/AudioFile.model';

/** Refuses ids that are not the user's own tracks, so a list can never expose someone else's. */
export const requireOwnTracks = async (userId: Types.ObjectId, ids: unknown[]): Promise<void> => {
  const wanted = new Set(ids.map((id) => (typeof id === 'string' && isValidObjectId(id) ? id.toLowerCase() : '')));
  const owned = wanted.has('') ? -1 : await AudioFile.countDocuments({ _id: { $in: [...wanted] }, userId });
  if (owned !== wanted.size) {
    throw new HttpError(400, 'Every track must be one of your own');
  }
};
