export const A = "/images/metropolitanschool.edu.in/Images/";
export const img = {
  logo: "/images/school-crest.webp",
  campus: "/media/campus-poster.jpg",
  aerial: "/media/campus-poster-2.jpg",
  corridor: "/media/campus-poster.jpg",
  campusDetail: "/media/campus-poster.jpg",
  courtyard: "/media/campus-poster-2.jpg",
  library: A + "library2_959bbb0f79.jpg",
  libraryRoom: A + "library_e812d05963.jpg",
  science: A + "Science_e5fca1d070.jpg",
  computer: A + "cs-lab_3fcf8c0187.jpg",
  classroom: A + "Excellence-10_5aa3bc0b8a.jpg",
  activity: A + "ActivityRoom-1_32022dd4d8.JPG",
  students: A + "Excellence-1_d567d06042.jpg",
  sports: A + "Sports-1_7213f9011c.jpg",
  cultural: A + "Cultural-2_21891e6025.JPG",
  dance: A + "Dance-1_372d7a593f.jpg",
  picnic: A + "Picnic-1_d143ad6462.jpg",
  wellBeing: A + "WellBing-1_8c12a206f9.jpg",
};
export const navLinks = [
  ["/about", "Our story"],
  ["/history", "Our history"],
  ["/vision-and-mission", "Vision & values"],
  ["/academics", "Academics"],
  ["/icse", "ICSE"],
  ["/isc", "ISC"],
  ["/facilities", "Facilities"],
  ["/sports", "Sports"],
  ["/activities", "Activities"],
  ["/campus", "Campus life"],
  ["/our-institutions", "Our branches"],
  ["/gallery", "Gallery"],
  ["/achievements", "Recognition"],
  ["/news-events", "News & events"],
  ["/admissions", "Admissions"],
  ["/contact", "Contact"],
  ["/mandatory-disclosures", "Mandatory disclosures"],
  ["/policies", "Policies"],
] as const;
export const branches = [
  {
    name: "Metropolitan School",
    label: "Main campus",
    address: "11th Km Stone, Gorakhpur–Maharajganj Highway, Gulhariya Bazar, Gorakhpur, Uttar Pradesh",
    map: "https://www.google.com/maps/search/?api=1&query=Metropolitan+School%2C+11th+Km+Stone%2C+Gorakhpur-Maharajganj+Highway%2C+Gulhariya+Bazar%2C+Gorakhpur%2C+Uttar+Pradesh",
  },
  {
    name: "Metropolitan School, Surajkund",
    label: "Surajkund branch",
    address: "D-26, Awas Vikas Colony, Surajkund, Gorakhpur, Uttar Pradesh",
    map: "https://www.google.com/maps/search/?api=1&query=Metropolitan+School%2C+D-26%2C+Awas+Vikas+Colony%2C+Surajkund%2C+Gorakhpur%2C+Uttar+Pradesh",
  },
  {
    name: "Sanskriti Nursery",
    label: "Early learning · Est. 2004",
    address: "384, Kotwali Road, Gorakhpur, Uttar Pradesh",
    map: "https://www.google.com/maps/search/?api=1&query=Sanskriti+Nursery%2C+384+Kotwali+Road%2C+Gorakhpur%2C+Uttar+Pradesh",
  },
] as const;
export type Story = {
  title: string;
  body: string;
  image?: string;
  alt?: string;
};
export type PageData = {
  eyebrow: string;
  title: string;
  intro: string;
  image: string;
  caption: string;
  stories: Story[];
};
export const pages: Record<string, PageData> = {
  about: {
    eyebrow: "A school shaped by purpose",
    title: "We mould lives.",
    intro:
      "Since 1994, Metropolitan School has worked to shape sensitive, grounded, conscious and capable individuals—ready to help build a safe, self-sustaining and forward-looking society.",
    image: img.campus,
    caption: "Metropolitan School, Gorakhpur",
    stories: [
      {
        title: "A thoughtful beginning",
        body: "Founded in 1994 under the aegis of the Late Sardar Amarjeet Singh Memorial Educational Society, Metropolitan School is an English-medium, co-educational institution affiliated to CISCE, New Delhi.",
      },
      {
        title: "An education with character",
        body: "The school’s philosophy pairs academic learning with integrity, trust, self-discipline, secularism, tolerance, respect for individual rights, compassion and dedication to the nation.",
        image: img.wellBeing,
        alt: "Students learning and growing together",
      },
      {
        title: "A place to grow",
        body: "The campus offers spacious, ventilated classrooms and informal places that support learning, physical activity and time together.",
        image: img.courtyard,
        alt: "A view of the school campus",
      },
    ],
  },
  academics: {
    eyebrow: "Learning at Metropolitan",
    title: "Curiosity, given room to grow.",
    intro:
      "Metropolitan School is an English-medium, co-educational 10+2 institution affiliated to the Council for the Indian School Certificate Examinations (CISCE), New Delhi.",
    image: img.library,
    caption: "A quiet place to explore ideas",
    stories: [
      {
        title: "ICSE · Classes IX and X",
        body: "The ICSE is a two-year programme with compulsory and elective subjects. Families can confirm the current year’s subject choices and policies with the school.",
      },
      {
        title: "ISC · Classes XI and XII",
        body: "The school lists Humanities, Commerce and Science at ISC level. English is compulsory; available subject combinations depend on the school’s annual feasibility survey and Council eligibility rules.",
        image: img.science,
        alt: "Science laboratory",
      },
      {
        title: "Learning through doing",
        body: "Students can explore learning in the library, mathematics and science laboratories, computer lab and audio-visual spaces.",
        image: img.classroom,
        alt: "Students in a classroom",
      },
    ],
  },
  facilities: {
    eyebrow: "Spaces for learning",
    title: "A campus made for discovery.",
    intro:
      "From focused study to hands-on exploration, the school’s listed facilities give students different ways to engage with what they are learning.",
    image: img.corridor,
    caption: "Inside Metropolitan School",
    stories: [
      {
        title: "Read, research, imagine",
        body: "The school lists a library and a second library space among its facilities.",
        image: img.libraryRoom,
        alt: "The school library",
      },
      {
        title: "Bring ideas to life",
        body: "Listed facilities include mathematics, science and computer science laboratories, alongside smart e-classrooms and audio-visual halls.",
        image: img.computer,
        alt: "Computer science laboratory",
      },
      {
        title: "A joyful start",
        body: "The Activity Room page describes an indoor kindergarten space with sensory wall panels, soft-play toys and an interactive floor projector.",
        image: img.activity,
        alt: "Early years activity",
      },
    ],
  },
  campus: {
    eyebrow: "Life beyond the classroom",
    title: "A school is made of moments.",
    intro:
      "Performances, games, celebrations and time spent together make a school community. Explore moments from life at Metropolitan.",
    image: img.cultural,
    caption: "A school celebration",
    stories: [
      {
        title: "Move with confidence",
        body: "The school lists sports and games among its co-curricular offerings. These photographs show students taking part in sporting activities.",
        image: img.sports,
        alt: "Students participating in sports",
      },
      {
        title: "Find your voice",
        body: "School photographs document cultural performances and dance activities, bringing students together on stage.",
        image: img.dance,
        alt: "A student dance performance",
      },
      {
        title: "Learning together",
        body: "Picnics, tours and shared school days bring learning beyond the classroom.",
        image: img.picnic,
        alt: "Students on a school outing",
      },
    ],
  },
  admissions: {
    eyebrow: "Join the Metropolitan community",
    title: "Start a conversation.",
    intro:
      "For current admissions availability, procedures, fees and subject combinations, please speak directly with the school. This online information is a starting point; the school can confirm the latest details.",
    image: img.campus,
    caption: "Metropolitan School, Gorakhpur",
    stories: [
      {
        title: "Your admission journey",
        body: "Begin with registration and an application. Admission decisions rest with the Principal. Request the current prospectus and fee information before applying.",
      },
      {
        title: "Plan a campus visit",
        body: "Call +91 98387 86999 or email contact@metropolitanschool.edu.in to ask about admissions or arrange a conversation with the school.",
      },
    ],
  },
  contact: {
    eyebrow: "We’re here to help",
    title: "Come say hello.",
    intro:
      "For admissions, campus visits and general enquiries, contact Metropolitan School directly.",
    image: img.campusDetail,
    caption: "An aerial view of Metropolitan School",
    stories: [
      {
        title: "Main campus",
        body: "11th Km Stone, off Gorakhpur–Maharajganj Highway, about 3 km beyond Medical College; village Parasia, Medical College Road, Gulhariya Bazar, Gorakhpur, Uttar Pradesh, India.",
      },
      {
        title: "Reach the school",
        body: "Email contact@metropolitanschool.edu.in or call +91 98387 86999. For the Director’s office, email director@metropolitanschool.edu.in.",
      },
    ],
  },
  disclosures: {
    eyebrow: "School information",
    title: "Policies & disclosures.",
    intro:
      "For current statutory disclosures, policies and circulars, contact the school office.",
    image: img.library,
    caption: "Metropolitan School",
    stories: [
      {
        title: "Official website",
        body: "Visit metropolitanschool.edu.in for the latest public notices, mandatory disclosures and documents.",
      },
      {
        title: "Request a document",
        body: "Email contact@metropolitanschool.edu.in to request a current disclosure or policy document.",
      },
    ],
  },
  achievements: {
    eyebrow: "Celebrating our students",
    title: "Every step forward matters.",
    intro:
      "School photographs capture moments of student recognition and celebration. We honour the effort, curiosity and participation behind each moment.",
    image: img.students,
    caption: "Student recognition at Metropolitan School",
    stories: [
      {
        title: "Recognising progress",
        body: "Students are recognised for their participation and accomplishments across school life. Browse moments from the school community in our gallery.",
        image: img.students,
        alt: "A Metropolitan student receiving recognition",
      },
      {
        title: "Results and awards",
        body: "For current examination results and verified award details, please contact the school office. Rankings and results are not reproduced here without supporting records.",
      },
    ],
  },
  history: {
    eyebrow: "Our story · Since 1994",
    title: "A beginning that keeps becoming.",
    intro:
      "Metropolitan School began in Gorakhpur in 1994. It is guided by the Late Sardar Amarjeet Singh Memorial Educational Society and carries forward an ambition to shape capable, conscious and compassionate people.",
    image: img.campus,
    caption: "Metropolitan School, Gorakhpur",
    stories: [
      {
        title: "The year our story began",
        body: "Established in 1994, Metropolitan School grew from a commitment to education that prepares young people for more than examinations.",
      },
      {
        title: "Rooted in Gorakhpur",
        body: "The school serves its community from the Gorakhpur–Maharajganj highway. It is an English-medium, co-educational institution offering education from kindergarten through Classes XI and XII.",
        image: img.campusDetail,
        alt: "The Metropolitan School campus",
      },
      {
        title: "Our wider school family",
        body: "The school family also includes Metropolitan School, Surajkund at D-26, Awas Vikas Colony, and Sanskriti Nursery at 384 Kotwali Road. Founded in 2004, Sanskriti Nursery serves early learners. Contact each school office for current admissions and class availability.",
      },
      {
        title: "A continuing purpose",
        body: "The school’s guiding thought is expressed in four words: We Mould Lives.",
      },
    ],
  },
  "our-institutions": {
    eyebrow: "Our school family",
    title: "Three places to learn and grow.",
    intro:
      "Metropolitan School’s main campus and Surajkund branch, together with Sanskriti Nursery, welcome learners at different stages in Gorakhpur.",
    image: img.aerial,
    caption: "The Metropolitan School campus",
    stories: [
      {
        title: "A place for every beginning",
        body: "Explore our Gorakhpur school locations below and open directions in Google Maps. Contact each office to confirm current admissions, classes and visiting hours.",
      },
    ],
  },
  "vision-and-mission": {
    eyebrow: "What guides us",
    title: "Education for a fuller life.",
    intro:
      "Metropolitan School describes an education that develops the body, mind and spirit, and shapes grounded, sensitive and capable individuals.",
    image: img.wellBeing,
    caption: "Growing together",
    stories: [
      {
        title: "A clear sense of purpose",
        body: "The school’s stated ambition is to shape sensitive, grounded, conscious and capable individuals who can help build a safe, self-sustaining and forward-looking society.",
      },
      {
        title: "Values lived every day",
        body: "Integrity, trust, self-discipline, secularism, tolerance, respect for individual rights, compassion and dedication to the nation guide school life.",
      },
      {
        title: "Excellence in body, mind and spirit",
        body: "Academic learning sits alongside physical development, creative expression and shared responsibility.",
      },
    ],
  },
  icse: {
    eyebrow: "Secondary · Classes IX–X",
    title: "Learn deeply. Think clearly.",
    intro:
      "Metropolitan School offers the Indian Certificate of Secondary Education programme through the Council for the Indian School Certificate Examinations.",
    image: img.classroom,
    caption: "Learning at Metropolitan School",
    stories: [
      {
        title: "A broad course of study",
        body: "ICSE is a two-year programme combining compulsory subjects and electives. Please contact the school for the current subject list, eligibility and examination guidance.",
      },
      {
        title: "Current information",
        body: "Subject options and school policies can change. Families should confirm the latest academic details directly with the school office.",
        image: img.library,
        alt: "Students working in the school library",
      },
    ],
  },
  isc: {
    eyebrow: "Senior secondary · Classes XI–XII",
    title: "Choose a direction. Keep growing.",
    intro:
      "Metropolitan School offers the Indian School Certificate programme under the Council for the Indian School Certificate Examinations.",
    image: img.science,
    caption: "Exploring ideas in the science laboratory",
    stories: [
      {
        title: "Three listed streams",
        body: "The school lists Humanities, Commerce and Science for ISC. English is compulsory. Subject combinations are subject to the school’s annual feasibility survey and Council eligibility rules.",
      },
      {
        title: "Plan with the school",
        body: "Contact the school to confirm current subject combinations, admission criteria and academic guidance for the year you are considering.",
        image: img.computer,
        alt: "Computer science learning space",
      },
    ],
  },
  sports: {
    eyebrow: "Movement & wellbeing",
    title: "Find strength in movement.",
    intro:
      "Sports and games are part of the school’s co-curricular life. School photographs show students participating in physical activities and shared competitions.",
    image: img.sports,
    caption: "School sports",
    stories: [
      {
        title: "Play and participate",
        body: "Physical activities give students opportunities to move, participate and learn alongside one another. Ask the school about current sports and team opportunities.",
      },
      {
        title: "A place for every interest",
        body: "The campus offers students space for curricular learning, physical activity and leisure.",
        image: img.courtyard,
        alt: "A view of the school grounds",
      },
    ],
  },
  activities: {
    eyebrow: "Beyond the timetable",
    title: "A wider world of expression.",
    intro:
      "Metropolitan students take part in sports, dance and performing arts, cultural programmes, social service, tours and picnics.",
    image: img.cultural,
    caption: "A school performance",
    stories: [
      {
        title: "Create and perform",
        body: "Photographs from the school document dance and cultural performances.",
        image: img.dance,
        alt: "Students taking part in dance",
      },
      {
        title: "Learn through community",
        body: "Social service and trips give students ways to learn through community and shared experience.",
        image: img.picnic,
        alt: "Students on a school outing",
      },
      {
        title: "Take part",
        body: "Contact the school for details of the current activity calendar and student opportunities.",
      },
    ],
  },
  "news-events": {
    eyebrow: "From school life",
    title: "Moments that bring us together.",
    intro:
      "Explore school photographs of performances, sports, student recognition and shared activities. Contact Metropolitan School for current circulars and event dates.",
    image: img.students,
    caption: "A moment from school life",
    stories: [
      {
        title: "On stage",
        body: "Students participate in cultural programmes and dance performances.",
        image: img.cultural,
        alt: "A school cultural performance",
      },
      {
        title: "In the community",
        body: "Trips, picnics and shared celebrations are among the activities described by the school.",
        image: img.picnic,
        alt: "Students on a trip",
      },
      {
        title: "Find the latest updates",
        body: "For current event notices, schedules and circulars, contact the school office.",
      },
    ],
  },
  "mandatory-disclosures": {
    eyebrow: "Public information",
    title: "Mandatory disclosures.",
    intro:
      "Request current statutory information and supporting documents from Metropolitan School.",
    image: img.library,
    caption: "Metropolitan School",
    stories: [
      {
        title: "School affiliation",
        body: "Metropolitan School is affiliated to the Council for the Indian School Certificate Examinations, New Delhi. Affiliation number: UP-164.",
      },
      {
        title: "Request current documents",
        body: "Email contact@metropolitanschool.edu.in or call +91 98387 86999 to request an up-to-date document.",
      },
    ],
  },
  policies: {
    eyebrow: "School information",
    title: "Policies & parent information.",
    intro:
      "School policies, fee information and circulars may be updated. Contact the school office for current documents.",
    image: img.libraryRoom,
    caption: "Metropolitan School",
    stories: [
      {
        title: "Current versions",
        body: "For current policies, fees, academic procedures and parent notices, request copies from the school.",
      },
      {
        title: "Speak with the school",
        body: "Email contact@metropolitanschool.edu.in or call +91 98387 86999.",
      },
    ],
  },
};
