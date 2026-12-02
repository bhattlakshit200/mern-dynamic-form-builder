import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../app.js';
import { connectDatabase, disconnectDatabase } from '../config/db.js';

const TEST_MONGO_URI =
  process.env.TEST_MONGO_URI ||
  'mongodb://127.0.0.1:27017/dynamic_form_builder_test';

let app;
let createdFormId;
let shareId;

describe('Dynamic Form Builder REST API', () => {
  before(async () => {
    await connectDatabase(TEST_MONGO_URI);
    await mongoose.connection.dropDatabase();
    app = createApp();
  });

  after(async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.dropDatabase();
    }
    await disconnectDatabase();
  });

  it('creates a form with multiple field types and returns a unique shareId', async () => {
    const res = await request(app)
      .post('/api/forms')
      .send({
        title: 'Candidate Assessment Form',
        description: 'Testing dynamic fields',
        fields: [
          {
            fieldId: 'fld_name',
            type: 'text',
            label: 'Candidate Name',
            required: true,
          },
          {
            fieldId: 'fld_score',
            type: 'number',
            label: 'Experience Years',
            required: true,
          },
          {
            fieldId: 'fld_stack',
            type: 'checkbox',
            label: 'Tech Stack',
            required: true,
            options: ['MongoDB', 'Express', 'React', 'Node.js'],
          },
          {
            fieldId: 'fld_joined',
            type: 'date',
            label: 'Available Date',
            required: false,
          },
        ],
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data._id);
    assert.ok(res.body.data.shareId);
    createdFormId = res.body.data._id;
    shareId = res.body.data.shareId;
  });

  it('lists and updates the created form', async () => {
    const listRes = await request(app).get('/api/forms');
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.data.length, 1);

    const updateRes = await request(app)
      .put(`/api/forms/${createdFormId}`)
      .send({
        title: 'Candidate Assessment Form v2',
        description: 'Updated description',
        fields: [
          {
            fieldId: 'fld_name',
            type: 'text',
            label: 'Full Name',
            required: true,
          },
          {
            fieldId: 'fld_score',
            type: 'number',
            label: 'Experience Years',
            required: true,
          },
          {
            fieldId: 'fld_stack',
            type: 'checkbox',
            label: 'Tech Stack',
            required: true,
            options: ['MongoDB', 'Express', 'React', 'Node.js'],
          },
        ],
      });

    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.title, 'Candidate Assessment Form v2');
    assert.equal(updateRes.body.data.fields.length, 3);
  });

  it('rejects invalid public submission with 400 and field errors', async () => {
    const res = await request(app)
      .post(`/api/public/forms/${shareId}/responses`)
      .send({
        answers: {
          fld_name: '',
          fld_score: 'abc',
          fld_stack: ['Python'],
        },
      });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.ok(res.body.error.details.fld_name);
    assert.ok(res.body.error.details.fld_score);
    assert.ok(res.body.error.details.fld_stack);
  });

  it('saves valid public submission, returns analytics, and exports CSV', async () => {
    const submitRes = await request(app)
      .post(`/api/public/forms/${shareId}/responses`)
      .send({
        answers: {
          fld_name: 'Lakshya',
          fld_score: 4,
          fld_stack: ['MongoDB', 'React'],
        },
      });

    assert.equal(submitRes.status, 201);
    assert.equal(submitRes.body.data.answers.fld_score, 4);

    const responsesRes = await request(app).get(
      `/api/forms/${createdFormId}/responses`
    );
    assert.equal(responsesRes.status, 200);
    assert.equal(responsesRes.body.data.responses.length, 1);
    assert.equal(responsesRes.body.data.analytics.totalResponses, 1);

    const csvRes = await request(app).get(
      `/api/forms/${createdFormId}/responses/export`
    );
    assert.equal(csvRes.status, 200);
    assert.match(csvRes.headers['content-type'], /text\/csv/);
    assert.ok(csvRes.text.includes('Lakshya'));
    assert.ok(csvRes.text.includes('MongoDB; React'));
  });

  it('deletes form and cascades deletion to its responses', async () => {
    const delRes = await request(app).delete(`/api/forms/${createdFormId}`);
    assert.equal(delRes.status, 200);

    const publicRes = await request(app).get(`/api/public/forms/${shareId}`);
    assert.equal(publicRes.status, 404);
  });
});
