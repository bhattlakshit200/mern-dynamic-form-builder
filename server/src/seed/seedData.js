import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { Form } from '../models/Form.js';
import { Response } from '../models/Response.js';

const sampleForms = [
  {
    title: 'Product Feedback Survey',
    description:
      'Help us improve our Dynamic Form Builder by sharing your experience and feature priorities.',
    shareId: 'demo-feedback',
    fields: [
      {
        fieldId: 'fld_name',
        type: 'text',
        label: 'Full Name',
        placeholder: 'e.g. Aarav Sharma',
        required: true,
        options: [],
      },
      {
        fieldId: 'fld_rating',
        type: 'number',
        label: 'Satisfaction Score (1-10)',
        placeholder: 'Enter a number between 1 and 10',
        required: true,
        options: [],
      },
      {
        fieldId: 'fld_role',
        type: 'dropdown',
        label: 'Your Primary Role',
        placeholder: 'Select your role',
        required: true,
        options: ['Software Developer', 'Product Manager', 'UI/UX Designer', 'Operations'],
      },
      {
        fieldId: 'fld_recommend',
        type: 'radio',
        label: 'Would you recommend this tool to a colleague?',
        placeholder: '',
        required: true,
        options: ['Yes, definitely', 'Maybe', 'Not right now'],
      },
      {
        fieldId: 'fld_features',
        type: 'checkbox',
        label: 'Which features do you use most?',
        placeholder: '',
        required: false,
        options: ['Live Preview', 'Drag & Drop Ordering', 'CSV Export', 'Response Analytics'],
      },
      {
        fieldId: 'fld_date',
        type: 'date',
        label: 'Date of Review',
        placeholder: '',
        required: true,
        options: [],
      },
    ],
  },
  {
    title: 'MERN Stack Workshop RSVP',
    description:
      'Register for our hands-on weekend workshop covering REST APIs, MongoDB schema design, and React patterns.',
    shareId: 'demo-workshop',
    fields: [
      {
        fieldId: 'fld_attendee',
        type: 'text',
        label: 'Attendee Name',
        placeholder: 'Your full name',
        required: true,
        options: [],
      },
      {
        fieldId: 'fld_experience',
        type: 'number',
        label: 'Years of Experience',
        placeholder: '0',
        required: true,
        options: [],
      },
      {
        fieldId: 'fld_track',
        type: 'radio',
        label: 'Preferred Session Track',
        placeholder: '',
        required: true,
        options: ['Backend & MongoDB', 'Frontend React Architecture', 'Full-Stack Deployment'],
      },
      {
        fieldId: 'fld_dietary',
        type: 'checkbox',
        label: 'Workshop Logistics',
        placeholder: '',
        required: false,
        options: ['Need Vegetarian Lunch', 'Bringing Own Laptop', 'Interested in Code Review'],
      },
      {
        fieldId: 'fld_session_date',
        type: 'date',
        label: 'Preferred Attendance Date',
        placeholder: '',
        required: true,
        options: [],
      },
    ],
  },
  {
    title: 'Customer Bug Report',
    description:
      'Report any unexpected behavior so our engineering team can reproduce and resolve it quickly.',
    shareId: 'demo-bug-report',
    fields: [
      {
        fieldId: 'fld_summary',
        type: 'text',
        label: 'Issue Summary',
        placeholder: 'Short description of the problem',
        required: true,
        options: [],
      },
      {
        fieldId: 'fld_severity',
        type: 'dropdown',
        label: 'Severity Level',
        placeholder: 'Choose severity',
        required: true,
        options: ['Low', 'Medium', 'High', 'Critical'],
      },
      {
        fieldId: 'fld_observed_on',
        type: 'date',
        label: 'Date Observed',
        placeholder: '',
        required: true,
        options: [],
      },
    ],
  },
];

const seed = async () => {
  await connectDatabase();

  await Response.deleteMany({});
  await Form.deleteMany({});

  const createdForms = await Form.insertMany(sampleForms);
  const [feedbackForm, workshopForm] = createdForms;

  const feedbackResponses = [
    {
      formId: feedbackForm._id,
      submittedAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
      answers: {
        fld_name: 'Ananya Verma',
        fld_rating: 9,
        fld_role: 'Software Developer',
        fld_recommend: 'Yes, definitely',
        fld_features: ['Live Preview', 'CSV Export', 'Response Analytics'],
        fld_date: '2026-11-28',
      },
    },
    {
      formId: feedbackForm._id,
      submittedAt: new Date(Date.now() - 1000 * 60 * 60 * 30),
      answers: {
        fld_name: 'Rohan Kulkarni',
        fld_rating: 8,
        fld_role: 'Product Manager',
        fld_recommend: 'Yes, definitely',
        fld_features: ['Drag & Drop Ordering', 'CSV Export'],
        fld_date: '2026-11-29',
      },
    },
    {
      formId: feedbackForm._id,
      submittedAt: new Date(Date.now() - 1000 * 60 * 60 * 14),
      answers: {
        fld_name: 'Meera Nair',
        fld_rating: 10,
        fld_role: 'UI/UX Designer',
        fld_recommend: 'Yes, definitely',
        fld_features: ['Live Preview', 'Drag & Drop Ordering'],
        fld_date: '2026-11-30',
      },
    },
    {
      formId: feedbackForm._id,
      submittedAt: new Date(Date.now() - 1000 * 60 * 60 * 4),
      answers: {
        fld_name: 'Kabir Mehta',
        fld_rating: 7,
        fld_role: 'Operations',
        fld_recommend: 'Maybe',
        fld_features: ['CSV Export'],
        fld_date: '2026-12-01',
      },
    },
  ];

  const workshopResponses = [
    {
      formId: workshopForm._id,
      submittedAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
      answers: {
        fld_attendee: 'Siddharth Rao',
        fld_experience: 3,
        fld_track: 'Backend & MongoDB',
        fld_dietary: ['Bringing Own Laptop', 'Interested in Code Review'],
        fld_session_date: '2026-12-12',
      },
    },
    {
      formId: workshopForm._id,
      submittedAt: new Date(Date.now() - 1000 * 60 * 60 * 8),
      answers: {
        fld_attendee: 'Priya Iyer',
        fld_experience: 5,
        fld_track: 'Full-Stack Deployment',
        fld_dietary: ['Need Vegetarian Lunch', 'Bringing Own Laptop'],
        fld_session_date: '2026-12-12',
      },
    },
  ];

  await Response.insertMany([...feedbackResponses, ...workshopResponses]);

  await Form.findByIdAndUpdate(feedbackForm._id, {
    responseCount: feedbackResponses.length,
  });
  await Form.findByIdAndUpdate(workshopForm._id, {
    responseCount: workshopResponses.length,
  });

  console.log(
    `Seeded ${createdForms.length} sample forms and ${
      feedbackResponses.length + workshopResponses.length
    } sample responses.`
  );
  await disconnectDatabase();
};

seed().catch(async (err) => {
  console.error('Seed failed:', err);
  await disconnectDatabase();
  process.exit(1);
});
