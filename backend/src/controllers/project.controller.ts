import { handle, HttpError, idParam, pick } from '../http';
import { requireOwnTracks } from './ownTracks';
import type { AuthRequest } from '../middleware/auth.middleware';
import Project from '../models/Project.model';
import type { IProject } from '../models/Project.model';

const EDITABLE = ['name', 'description', 'bpm', 'timeSignature', 'key', 'tracks', 'masterVolume'] as const;

const fieldsFrom = async (req: AuthRequest): Promise<Record<string, unknown>> => {
  const fields = pick(req.body, EDITABLE);
  if (fields.tracks !== undefined) {
    if (!Array.isArray(fields.tracks)) {
      throw new HttpError(400, 'tracks must be a list');
    }
    await requireOwnTracks(
      req.user!._id,
      fields.tracks.map((t) => t?.audioFileId).filter((id) => id !== null && id !== undefined)
    );
  }
  return fields;
};

const findOwn = async (req: AuthRequest): Promise<IProject> => {
  const project = await Project.findOne({ _id: idParam(req), userId: req.user!._id });
  if (!project) {
    throw new HttpError(404, 'Project not found');
  }
  return project;
};

export const createProject = handle(async (req, res) => {
  const project = await Project.create({ ...(await fieldsFrom(req)), userId: req.user!._id });
  res.status(201).json({ success: true, data: project });
});

export const getProjects = handle(async (req, res) => {
  const projects = await Project.find({ userId: req.user!._id }).sort({ updatedAt: -1 });
  res.json({ success: true, count: projects.length, data: projects });
});

export const getProject = handle(async (req, res) => {
  const project = await findOwn(req);
  await project.populate({ path: 'tracks.audioFileId', match: { userId: req.user!._id } });
  res.json({ success: true, data: project });
});

export const updateProject = handle(async (req, res) => {
  const project = await findOwn(req);
  project.set(await fieldsFrom(req));
  await project.save();
  res.json({ success: true, data: project });
});

export const deleteProject = handle(async (req, res) => {
  await (await findOwn(req)).deleteOne();
  res.json({ success: true, message: 'Project deleted successfully' });
});
