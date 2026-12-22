import type { Form, FormSettings } from "@/types/form";
import type { DocumentTemplate } from "@/types/template";
import type {
  ActivityEvent,
  DashboardMetrics,
  Submission,
} from "@/types/submission";

const defaultSettings: FormSettings = {
  outputFormat: "pdf",
  delivery: "download",
  webhookEnabled: false,
  webhookUrl: "",
  notifyEmail: "ops@fillnova.app",
  logoUrl: null,
};

export const forms: Form[] = [
  {
    id: "frm_onboarding",
    name: "Client onboarding",
    slug: "client-onboarding",
    status: "active",
    description: "Collects client details and a signature for the welcome packet.",
    submissionCount: 48,
    updatedAt: "2026-09-24T14:10:00.000Z",
    settings: { ...defaultSettings, webhookEnabled: true, webhookUrl: "https://hooks.fillnova.app/onboarding" },
    fields: [
      {
        id: "fld_name",
        key: "client_full_name",
        label: "Client Full Name",
        type: "text",
        required: true,
        placeholder: "Amina Okonkwo",
        order: 0,
      },
      {
        id: "fld_email",
        key: "client_email",
        label: "Client Email",
        type: "email",
        required: true,
        placeholder: "amina@studio.co",
        order: 1,
      },
      {
        id: "fld_start",
        key: "start_date",
        label: "Start Date",
        type: "date",
        required: true,
        order: 2,
      },
      {
        id: "fld_plan",
        key: "plan_name",
        label: "Plan",
        type: "dropdown",
        required: true,
        options: ["Starter", "Growth", "Scale"],
        order: 3,
      },
      {
        id: "fld_signature",
        key: "client_signature",
        label: "Signature",
        type: "signature",
        required: true,
        order: 4,
      },
    ],
  },
  {
    id: "frm_invoice",
    name: "Invoice request",
    slug: "invoice-request",
    status: "draft",
    description: "Asks for billing details before a PDF invoice is generated.",
    submissionCount: 0,
    updatedAt: "2026-09-22T09:40:00.000Z",
    settings: { ...defaultSettings, outputFormat: "docx", delivery: "email" },
    fields: [
      {
        id: "fld_company",
        key: "company_name",
        label: "Company Name",
        type: "text",
        required: true,
        placeholder: "Northwind Studio",
        order: 0,
      },
      {
        id: "fld_amount",
        key: "invoice_amount",
        label: "Invoice Amount",
        type: "number",
        required: true,
        placeholder: "2400",
        order: 1,
      },
    ],
  },
  {
    id: "frm_nda",
    name: "Mutual NDA",
    slug: "mutual-nda",
    status: "archived",
    description: "Retired NDA flow kept for the document archive.",
    submissionCount: 126,
    updatedAt: "2026-08-02T16:05:00.000Z",
    settings: { ...defaultSettings },
    fields: [
      {
        id: "fld_party",
        key: "party_name",
        label: "Party Name",
        type: "text",
        required: true,
        order: 0,
      },
    ],
  },
];

export const templates: DocumentTemplate[] = [
  {
    id: "tpl_onboarding",
    formId: "frm_onboarding",
    name: "Welcome packet",
    format: "pdf",
    fileName: "welcome-packet.pdf",
    tokens: [
      { id: "tok_name", raw: "{{ client_full_name }}", key: "client_full_name" },
      { id: "tok_email", raw: "{{ client_email }}", key: "client_email" },
      { id: "tok_start", raw: "{{ start_date }}", key: "start_date" },
      { id: "tok_plan", raw: "{{ plan_name }}", key: "plan_name" },
      { id: "tok_sign", raw: "{{ client_signature }}", key: "client_signature" },
    ],
  },
  {
    id: "tpl_nda",
    formId: "frm_nda",
    name: "Mutual NDA",
    format: "pdf",
    fileName: "mutual-nda.pdf",
    tokens: [{ id: "tok_party", raw: "{{ party_name }}", key: "party_name" }],
  },
];

export const submissions: Submission[] = [
  {
    id: "sub_1",
    formId: "frm_onboarding",
    submitterName: "Amina Okonkwo",
    submitterEmail: "amina@studio.co",
    createdAt: "2026-09-25T11:24:00.000Z",
    answers: {
      client_full_name: "Amina Okonkwo",
      client_email: "amina@studio.co",
      start_date: "2026-10-01",
      plan_name: "Growth",
    },
    document: {
      id: "doc_1",
      format: "pdf",
      fileName: "welcome-amina-okonkwo.pdf",
      previewUrl: "/images/fillnova-logo.png",
    },
  },
  {
    id: "sub_2",
    formId: "frm_onboarding",
    submitterName: "Mateo Herrera",
    submitterEmail: "mateo@herrera.legal",
    createdAt: "2026-09-23T18:02:00.000Z",
    answers: {
      client_full_name: "Mateo Herrera",
      client_email: "mateo@herrera.legal",
      start_date: "2026-09-30",
      plan_name: "Scale",
    },
    document: {
      id: "doc_2",
      format: "pdf",
      fileName: "welcome-mateo-herrera.pdf",
      previewUrl: "/images/fillnova-logo.png",
    },
  },
  {
    id: "sub_3",
    formId: "frm_onboarding",
    submitterName: "Hana Sato",
    submitterEmail: "hana@sato.jp",
    createdAt: "2026-09-18T08:15:00.000Z",
    answers: {
      client_full_name: "Hana Sato",
      client_email: "hana@sato.jp",
      start_date: "2026-09-20",
      plan_name: "Starter",
    },
    document: {
      id: "doc_3",
      format: "pdf",
      fileName: "welcome-hana-sato.pdf",
      previewUrl: "/images/fillnova-logo.png",
    },
  },
];

export const metrics: DashboardMetrics = {
  totalForms: forms.length,
  documentsThisMonth: 86,
  responseRate: 0.72,
  storageUsedMb: 418,
  storageLimitMb: 2048,
};

export const activity: ActivityEvent[] = submissions.map((submission) => ({
  id: `act_${submission.id}`,
  formId: submission.formId,
  formName: forms.find((form) => form.id === submission.formId)?.name ?? "Form",
  submitterName: submission.submitterName,
  documentName: submission.document.fileName,
  createdAt: submission.createdAt,
}));

const mappings = new Map<string, Record<string, string | null>>([
  [
    "frm_onboarding",
    {
      tok_name: "fld_name",
      tok_email: "fld_email",
      tok_start: "fld_start",
      tok_plan: "fld_plan",
      tok_sign: null,
    },
  ],
  ["frm_nda", { tok_party: "fld_party" }],
]);

export let templateRecords = templates.map((template) => ({
  ...template,
  tokens: template.tokens.map((token) => ({ ...token })),
}));

export function attachTemplate(template: DocumentTemplate) {
  templateRecords = [
    ...templateRecords.filter((item) => item.formId !== template.formId),
    { ...template, tokens: template.tokens.map((token) => ({ ...token })) },
  ];
}

export function getMappings(formId: string) {
  return mappings.get(formId) ?? {};
}

export function setMapping(formId: string, tokenId: string, fieldId: string | null) {
  const current = { ...(mappings.get(formId) ?? {}) };
  current[tokenId] = fieldId;
  mappings.set(formId, current);
}
