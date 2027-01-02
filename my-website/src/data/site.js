// Everything about YOU lives here. Edit this file and every page updates.
export const site = {
  name: 'Richard Morand',
  role: 'Data Engineer, Orlando, Florida',
  intro:
    'I build ETL processes, data models and dashboards that turn business and theme park operations data into reporting people can act on.',
  focus: 'Python, SQL, Power BI, Tableau, Spark, Firebase',
  resume: '', // put your PDF in the public folder, then write 'resume.pdf'
  photo: '/avatar-trucker-hat.png', // put a headshot in the public folder, then write 'photo.jpg'

  about: [
    'I hold a Master of Science in Data Analytics and a Bachelor of Science in Computer Science, both from UCF. More than seven years at Universal Destinations & Experiences have given me first-hand knowledge of guest-facing operations.',
    'I also serve as Telecommunications Chair for NSBE CFP, where I build the application forms and member login for the chapter website.',
  ],

  experience: [
    {
      role: 'Co-Owner and Data Engineer',
      place: 'Rich Bite Delights',
      dates: 'May 2024 – Present',
      points: [
        'Lead development of analytics products and reporting that support operations and strategic planning.',
        'Design dashboards that track business performance and behavioral trends.',
        'Create financial and demand forecasting models that guide inventory planning.',
      ],
    },
    {
      role: 'Security Officer, Corporal',
      place: 'Universal Destinations & Experiences',
      dates: 'May 2019 – Present',
      points: [
        'Built data models and calculated measures in Power BI and Tableau using SQL and DAX, automating metrics used in operational planning.',
        'Led business analysis and streamlining initiatives that reduced complexity in day-to-day operations.',
      ],
    },
    {
      role: 'Technology Clerk',
      place: 'Universal Destinations & Experiences',
      dates: 'Oct 2023 – Feb 2024',
      points: [
        'Worked with stakeholders across departments to identify reporting requirements and improve workflows.',
        'Developed data visualizations, reporting documentation and executive summaries for operational analysis.',
      ],
    },
  ],

  // One { } block per degree or certificate, newest first. `dates` is optional.
  education: [
    { degree: 'Master of Science in Data Analytics', school: 'University of Central Florida', dates: 'Dec 2026' },
    { degree: 'Bachelor of Science in Computer Science', school: 'University of Central Florida', dates: 'May 2022' },
  ],

    toolbox: [
    { section: 'Languages', tools: ['Python', 'R', 'SQL', 'DAX', 'JavaScript', 'Excel VBA'] },
    { section: 'BI and Reporting', tools: ['Power BI', 'Tableau', 'Data (Looker) Studio', 'Microsoft Excel'] },
    { section: 'Databases and Cloud', tools: ['MongoDB', 'Firestore', 'Firebase Auth', 'Firebase Storage', 'AWS'] },
    { section: 'Data and Machine Learning', tools: ['ETL', 'Data modeling', 'Preprocessing', 'Exploratory analysis', 'Forecasting', 'Requirements gathering', 'Reporting documentation', 'PySpark', 'Spark MLlib', 'scikit-learn', 'NumPy'] },
    { section: 'Parallel Computing', tools: ['multiprocessing', 'threading', 'mpi4py', 'Slurm'] },
    { section: 'Collaborative Tools', tools: ['GitHub', 'Monday.com', 'Notion', 'Confluence', 'SharePoint'] },
    { section: 'Other Tools', tools: ['Postman', 'Google Colab', 'Jupyter', 'Squarespace', 'Trigger Email', 'Zeffy', 'Claude'] },
  ],
  // toolbox: [
  //   { section: 'Languages', tools: ['Python', 'R', 'SQL', 'DAX', 'JavaScript', 'Excel VBA'] },
  //   { section: 'BI and Reporting', tools: ['Power BI', 'Tableau', 'Data (Looker) Studio', 'Microsoft Excel'] },
  //   { section: 'Databases and Cloud', tools: ['MongoDB', 'Firestore', 'Firebase Auth', 'Firebase Storage', 'AWS'] },
  //   { section: 'Data and Machine Learning', tools: ['ETL', 'Data modeling', 'Preprocessing', 'Exploratory analysis', 'Forecasting', 'Requirements gathering', 'Reporting documentation', 'PySpark', 'Spark MLlib', 'scikit-learn', 'NumPy'] },
  //   { section: 'Parallel Computing', tools: ['multiprocessing', 'threading', 'mpi4py', 'Slurm'] },
  //   { section: 'Collaborative Tools', tools: ['GitHub', 'Monday.com', 'Notion', 'Confluence', 'SharePoint'] },
  //   { section: 'Other Tools', tools: ['Postman', 'Google Colab', 'Jupyter', 'Squarespace', 'Trigger Email', 'Zeffy', 'Claude'] },
  // ],

  // Leave formId as '' to hide the contact form. To turn it on, use the code at the end of your Formspree address. For
  //   https://formspree.io/f/abcdwxyz  it is  'abcdwxyz'
  // Messages are forwarded to your inbox, so your email never appears on the site.
  // github and linkedin: full addresses starting with https://
  contact: { formId: '', github: 'https://github.com/MorandR', linkedin: 'https://www.linkedin.com/in/richard-morand' },
}
