/**
 * DEMO DATA ONLY.
 * Realistic sample records used until a secure clinic backend is connected.
 * Nothing here is live clinic data.
 */
import { addDays, format, subDays, subMinutes } from "date-fns";
import type {
  ActivityItem,
  Appointment,
  AppointmentStatus,
  BlockedDate,
  ClinicSchedule,
  ClinicSettings,
  Conversation,
  Doctor,
  Patient,
  Service,
} from "@/types/clinic";
import { clinicSlotsForDate } from "@/lib/scheduling";

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const ymd = (d: Date) => format(d, "yyyy-MM-dd");

export const seedSchedule: ClinicSchedule = {
  slotMinutes: 30,
  maxPerSlot: 1,
  week: [0, 1, 2, 3, 4, 5, 6].map((day) => ({
    day,
    open: day !== 5,
    sessions:
      day === 5
        ? []
        : [
            { start: "09:00", end: "13:00" },
            { start: "16:00", end: "20:00" },
          ],
  })),
};

export const seedDoctors: Doctor[] = [
  {
    id: "doc-1",
    name: "Dr. Farzana Rahman",
    specialization: "General Physician",
    phone: "+880 1711-000111",
    email: "farzana.rahman@saathiclinic.com.bd",
    workingDays: [6, 0, 1, 2, 3, 4],
    startTime: "09:00",
    endTime: "20:00",
    slotMinutes: 30,
    active: true,
  },
  {
    id: "doc-2",
    name: "Dr. Ashraful Alam",
    specialization: "Dermatologist",
    phone: "+880 1711-000122",
    email: "ashraful.alam@saathiclinic.com.bd",
    workingDays: [6, 0, 1, 2, 3, 4],
    startTime: "09:00",
    endTime: "20:00",
    slotMinutes: 30,
    active: true,
  },
  {
    id: "doc-3",
    name: "Dr. Shamima Nasrin",
    specialization: "Pediatrician",
    phone: "+880 1711-000133",
    email: "shamima.nasrin@saathiclinic.com.bd",
    workingDays: [6, 1, 3, 4],
    startTime: "09:00",
    endTime: "13:00",
    slotMinutes: 30,
    active: true,
  },
  {
    id: "doc-4",
    name: "Dr. Kamrul Hasan",
    specialization: "Dentist",
    phone: "+880 1711-000144",
    email: "kamrul.hasan@saathiclinic.com.bd",
    workingDays: [6, 2, 4],
    startTime: "16:00",
    endTime: "20:00",
    slotMinutes: 30,
    active: false,
  },
];

export const seedServices: Service[] = [
  {
    id: "svc-1",
    name: "General Consultation",
    description: "Routine check-up and diagnosis for common health concerns.",
    durationMinutes: 30,
    price: 800,
    doctorIds: ["doc-1"],
    active: true,
  },
  {
    id: "svc-2",
    name: "Dermatology",
    description: "Assessment and treatment of skin, hair and nail conditions.",
    durationMinutes: 30,
    price: 1200,
    doctorIds: ["doc-2"],
    active: true,
  },
  {
    id: "svc-3",
    name: "Skin Consultation",
    description: "Focused consultation for acne, pigmentation and skin care plans.",
    durationMinutes: 30,
    price: 1000,
    doctorIds: ["doc-2"],
    active: true,
  },
  {
    id: "svc-4",
    name: "Pediatric Consultation",
    description: "Child health check-ups, growth monitoring and vaccinations advice.",
    durationMinutes: 30,
    price: 1000,
    doctorIds: ["doc-3"],
    active: true,
  },
  {
    id: "svc-5",
    name: "Fever and Cold Consultation",
    description: "Quick consultation for fever, cough, cold and seasonal infections.",
    durationMinutes: 30,
    price: 600,
    doctorIds: ["doc-1", "doc-3"],
    active: true,
  },
  {
    id: "svc-6",
    name: "Follow-up Consultation",
    description: "Review visit after a previous consultation or treatment.",
    durationMinutes: 30,
    price: 500,
    doctorIds: ["doc-1", "doc-2", "doc-3"],
    active: true,
  },
  {
    id: "svc-7",
    name: "Dental Consultation",
    description: "Oral examination, cleaning advice and treatment planning.",
    durationMinutes: 30,
    price: 1000,
    doctorIds: ["doc-4"],
    active: false,
  },
];

const names = [
  "Tanvir Hasan",
  "Nusrat Jahan",
  "Rafiq Ahmed",
  "Farhana Akter",
  "Sabbir Hossain",
  "Mitu Rahman",
  "Imran Chowdhury",
  "Sadia Islam",
  "Mahmudul Karim",
  "Tasnim Sultana",
  "Arif Mahmud",
  "Shirin Akter",
  "Jahid Hasan",
  "Maliha Khan",
  "Rezaul Haque",
  "Sumaiya Chowdhury",
  "Habibur Rahman",
  "Rumana Parvin",
  "Nasir Uddin",
  "Lamia Tabassum",
  "Shakil Mia",
  "Anika Tahsin",
  "Faisal Siddique",
  "Mehjabin Haque",
];

/** Bangladeshi mobile number, e.g. "+880 1712-345678". */
function bdMobile(r: () => number): string {
  const digits = `1${Math.floor(300000000 + r() * 599999999)}`;
  return `+880 ${digits.slice(0, 4)}-${digits.slice(4)}`;
}

function buildPatients(today: Date): Patient[] {
  const r = rng(7);
  const list: Patient[] = names.map((name, i) => {
    const first = name.split(" ")[0]!.toLowerCase();
    return {
      id: `PT-${String(1001 + i)}`,
      name,
      phone: bdMobile(r),
      age: 4 + Math.floor(r() * 62),
      email: r() > 0.25 ? `${first}.${name.split(" ")[1]!.toLowerCase()}@gmail.com` : undefined,
      registeredAt: subDays(today, Math.floor(r() * 120) + (i < 4 ? 0 : 3)).toISOString(),
      source: r() > 0.3 ? "whatsapp" : "admin",
    };
  });
  list[0]!.age = 25; // matches the sample WhatsApp conversation
  return list;
}

function doctorForService(serviceId: string, r: () => number): string {
  const svc = seedServices.find((s) => s.id === serviceId)!;
  return svc.doctorIds[Math.floor(r() * svc.doctorIds.length)]!;
}

function buildAppointments(today: Date, patients: Patient[]): Appointment[] {
  const r = rng(42);
  const list: Appointment[] = [];
  const t = ymd(today);
  let seq = 2401;
  const id = () => `APT-${seq++}`;

  // Today's featured appointments from the brief
  const featured: [number, string, string, string, AppointmentStatus, "whatsapp" | "admin"][] = [
    [0, "doc-1", "svc-1", "10:00", "confirmed", "whatsapp"],
    [1, "doc-2", "svc-2", "11:30", "confirmed", "whatsapp"],
    [2, "doc-1", "svc-1", "12:00", "pending", "admin"],
    [3, "doc-2", "svc-3", "16:00", "confirmed", "whatsapp"],
  ];
  for (const [pi, doctorId, serviceId, time, status, source] of featured) {
    list.push({
      id: id(),
      patientId: patients[pi]!.id,
      doctorId,
      serviceId,
      date: t,
      time,
      status,
      source,
      createdAt: subDays(today, 1).toISOString(),
    });
  }

  const activeServices = seedServices.filter((s) => s.active).map((s) => s.id);
  for (let offset = -75; offset <= 14; offset++) {
    if (offset === 0) continue;
    const day = addDays(today, offset);
    const date = ymd(day);
    const count = Math.floor(r() * 6) + (offset < 0 ? 2 : 1);
    for (let k = 0; k < count; k++) {
      const serviceId = activeServices[Math.floor(r() * activeServices.length)]!;
      const doctorId = doctorForService(serviceId, r);
      const doctor = seedDoctors.find((d) => d.id === doctorId)!;
      const slots = clinicSlotsForDate(date, seedSchedule, [], doctor);
      if (!slots.length) continue;
      const time = slots[Math.floor(r() * slots.length)]!;
      if (list.some((a) => a.doctorId === doctorId && a.date === date && a.time === time)) continue;
      const roll = r();
      const status: AppointmentStatus =
        offset < 0
          ? roll < 0.74
            ? "completed"
            : roll < 0.88
              ? "cancelled"
              : "no-show"
          : roll < 0.8
            ? "confirmed"
            : roll < 0.93
              ? "pending"
              : "cancelled";
      list.push({
        id: id(),
        patientId: patients[Math.floor(r() * patients.length)]!.id,
        doctorId,
        serviceId,
        date,
        time,
        status,
        source: r() < 0.72 ? "whatsapp" : "admin",
        notes: r() < 0.2 ? "Patient requested a morning slot." : undefined,
        createdAt: subDays(day, 1 + Math.floor(r() * 4)).toISOString(),
      });
    }
  }
  // Tanvir's WhatsApp booking from the sample conversation: next open day, 11:30 AM
  let next = addDays(today, 1);
  while (next.getDay() === 5) next = addDays(next, 1);
  const nextDate = ymd(next);
  const clash = list.findIndex(
    (a) => a.doctorId === "doc-1" && a.date === nextDate && a.time === "11:30",
  );
  if (clash >= 0) list.splice(clash, 1);
  list.push({
    id: "APT-2400",
    patientId: patients[0]!.id,
    doctorId: "doc-1",
    serviceId: "svc-1",
    date: nextDate,
    time: "11:30",
    status: "confirmed",
    source: "whatsapp",
    createdAt: subMinutes(today, 21).toISOString(),
  });
  return list.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
}

function buildConversations(
  today: Date,
  patients: Patient[],
  appointments: Appointment[],
): Conversation[] {
  const base = subMinutes(today, 25);
  const at = (mins: number) => subMinutes(base, -mins).toISOString();
  const tanvirAppt = appointments.find((a) => a.id === "APT-2400")!;

  const tanvir: Conversation = {
    id: "conv-1",
    patientId: patients[0]!.id,
    status: "booked",
    unread: 0,
    messages: [
      { id: "m1", from: "patient", text: "Hi, I want to book an appointment.", at: at(0) },
      {
        id: "m2",
        from: "assistant",
        text: "Welcome to Saathi Clinic! May I know your name?",
        at: at(0.2),
      },
      { id: "m3", from: "patient", text: "Tanvir Hasan.", at: at(1) },
      {
        id: "m4",
        from: "assistant",
        text: "Thank you! Could you please tell me your age?",
        at: at(1.2),
      },
      { id: "m5", from: "patient", text: "25.", at: at(2) },
      {
        id: "m6",
        from: "assistant",
        text: "What would you like to consult our doctor about?",
        at: at(2.2),
      },
      { id: "m7", from: "patient", text: "General consultation.", at: at(3) },
      {
        id: "m8",
        from: "assistant",
        text: "Sure! We have availability tomorrow at 10:00 AM, 11:30 AM and 4:00 PM. Which time works for you?",
        at: at(3.3),
      },
      { id: "m9", from: "patient", text: "11:30 AM.", at: at(4) },
      { id: "m10", from: "assistant", text: "Your appointment has been confirmed!", at: at(4.2) },
      {
        id: "m11",
        from: "assistant",
        text: "",
        at: at(4.3),
        kind: "booking",
        appointmentId: tanvirAppt.id,
      },
    ],
  };

  const simple = (
    id: string,
    pi: number,
    status: Conversation["status"],
    unread: number,
    minsAgo: number,
    lines: [Conversation["messages"][number]["from"], string][],
  ): Conversation => ({
    id,
    patientId: patients[pi]!.id,
    status,
    unread,
    messages: lines.map(([from, text], i) => ({
      id: `${id}-${i}`,
      from,
      text,
      at: subMinutes(today, minsAgo - i).toISOString(),
    })),
  });

  return [
    simple("conv-2", 1, "active", 2, 6, [
      ["patient", "Assalamu alaikum, is Dr. Ashraful Alam available this Saturday?"],
      [
        "assistant",
        "Dr. Ashraful Alam is available on Saturday between 9:00 AM and 1:00 PM. Would you like me to book a slot?",
      ],
      ["patient", "Yes, around 11 please."],
      ["patient", "Also, how much is the consultation fee?"],
    ]),
    tanvir,
    simple("conv-3", 4, "needs-attention", 1, 48, [
      ["patient", "I need to reschedule my appointment, something urgent came up."],
      [
        "assistant",
        "I'm sorry to hear that. I've flagged this for our front desk team, who will get back to you shortly.",
      ],
      ["patient", "Please call me as soon as possible."],
    ]),
    simple("conv-4", 5, "booked", 0, 130, [
      ["patient", "Book a pediatric consultation for my son, he is 6."],
      [
        "assistant",
        "Of course. Dr. Shamima Nasrin is available on Thursday at 10:00 AM. Shall I confirm?",
      ],
      ["patient", "Yes please."],
      ["assistant", "Your appointment has been confirmed!"],
    ]),
    simple("conv-5", 8, "closed", 0, 600, [
      ["patient", "What are your clinic timings?"],
      [
        "assistant",
        "We're open Saturday to Thursday, 9:00 AM – 1:00 PM and 4:00 PM – 8:00 PM. We're closed on Fridays.",
      ],
      ["patient", "Thanks!"],
    ]),
    simple("conv-6", 11, "active", 0, 1500, [
      ["patient", "Do you treat hair fall?"],
      [
        "assistant",
        "Yes, our dermatologist Dr. Ashraful Alam treats hair and scalp conditions. Would you like to book a consultation?",
      ],
    ]),
  ];
}

function buildActivity(today: Date): ActivityItem[] {
  const ago = (m: number) => subMinutes(today, m).toISOString();
  return [
    {
      id: "act-1",
      type: "booked",
      text: "Tanvir Hasan booked General Consultation via WhatsApp",
      at: ago(21),
    },
    {
      id: "act-2",
      type: "registered",
      text: "Nusrat Jahan registered as a new patient",
      at: ago(64),
    },
    {
      id: "act-3",
      type: "rescheduled",
      text: "Sabbir Hossain rescheduled to tomorrow, 04:30 PM",
      at: ago(118),
    },
    {
      id: "act-4",
      type: "cancelled",
      text: "Shirin Akter cancelled Skin Consultation",
      at: ago(205),
    },
    {
      id: "act-5",
      type: "completed",
      text: "Dr. Farzana Rahman completed 6 consultations",
      at: ago(380),
    },
  ];
}

export const seedSettings: ClinicSettings = {
  clinicName: "Saathi Clinic",
  address: "House 42, Road 12, Dhanmondi, Dhaka 1209",
  phone: "+880 2-5501-2345",
  email: "hello@saathiclinic.com.bd",
  website: "https://saathiclinic.com.bd",
  mapsUrl: "https://maps.google.com/?q=Saathi+Clinic+Dhanmondi+Dhaka",
  timeZone: "Asia/Dhaka",
  assistantName: "Saathi Assistant",
  welcomeMessage: "Welcome to Saathi Clinic! May I know your name?",
  assistantActive: true,
  languages: ["Bangla", "English"],
  humanHandoff: true,
  handoffKeyword: "talk to staff",
  notifyConfirmation: true,
  notifyReminder: true,
  notifyCancellation: true,
  notifyReschedule: true,
  adminName: "Admin",
  adminEmail: "admin@saathiclinic.com.bd",
};

export function buildSeed(today = new Date()) {
  const patients = buildPatients(today);
  const appointments = buildAppointments(today, patients);
  const blocked: BlockedDate[] = [
    { id: "blk-1", date: ymd(addDays(today, 9)), reason: "Clinic maintenance" },
    {
      id: "blk-2",
      date: ymd(addDays(today, 4)),
      reason: "Dr. Ashraful Alam on leave",
      doctorId: "doc-2",
    },
  ];
  return {
    doctors: seedDoctors,
    services: seedServices,
    patients,
    appointments,
    conversations: buildConversations(today, patients, appointments),
    activity: buildActivity(today),
    schedule: seedSchedule,
    blocked,
    settings: seedSettings,
  };
}
