// One entry per project, newest first. Lists, filters, search, the sidebar
// and the toolbox are all generated from this list.
//
// Optional fields (left out of the page when missing):
//   links:   [{ label: 'GitHub', url: 'https://...' }]
//   image:    'photo.jpg'         put the file in /public
//   result:   'Short result'      shown in the project lists
//   period:   'Jan 2024 – Present' shown in place of the date
//   featured: 1                   puts it on the home page, in this order
//   why:     'Why I built it'
//   how:     ['step', 'step']
//   improve: ['What I would improve']
//   details: { title, items: [] } expandable section


/*
id: identifier of the title that is tied to the project
featured: ...
title: Name of the porject
results: the significance of the conclusion
date: Date project was completed
summary: brief description 
categories: Topic of project; i.e. IoT, Web-Dev
what: describe this project is aboutt
why: insert the inspiration
how: elaborate on how it works
tools: [
        Section: the 
        name: Name of Tool used
        use: What is the &name used for
       ]


*/
import thumbnail from '../visuals/auto-loan-calculator-thumbnail.jpg'
import demo from '../visuals/auto-loan-calculator-demo-dark.mp4'

export const projects = [
    {
    id: 'auto-loan',
    preview: thumbnail,
    featured: 0.5, // first on the home page. Use 7 to put it last
    title: 'Auto Loan Calculator',
    date: '2026-12',
    summary: 'A calculator that shows how extra payments change what a car loan costs.',
    categories: ['Web development', "Finance"],
    what: 'A car loan calculator with a full payment schedule. Add one-time payments or change the monthly amount to see the interest saved and the new payoff date, then print it or save it as a PDF or CSV.',
    tools: [
      { name: 'React', section: 'Other Tools', use: 'The page and its inputs' },
      { name: 'JavaScript', use: 'The loan math' },
    ],
    media: [{ src: demo, poster: thumbnail, caption: 'A quick look at how it works' }],
    links: [{ label: 'Open the calculator', url: '/auto-loan-calculator' }],
  }


  // {
  //   id: 'rich-bite-delights',
  //   preview: 'rich-bite-cover.jpg',
  //   media: [{ todo: 'an image or video' }],
  //   featured: 6,
  //   title: 'Rich Bite Delights website',
  //   date: '2026-12',
  //   summary: 'A website for my mini cheesecake brand, designed around our own photos and menu.',
  //   categories: ['Web development', 'Small business'],
  //   what: 'A website for Rich Bite Delights, the mini cheesecake brand I co-own in Orlando. It uses our own cheesecake photos and menu as the starting point for the design.',
  //   why: "I was inspired by Ferrero Rocher's AI \"Make It Gold\" gifting page and wanted that kind of experience for our cheesecakes.",
  //   tools: [{ name: 'Claude', use: 'Building the site' }],
  // },
  // {
  //   id: 'nsbe-forms',
  //   featured: 5,
  //   title: 'NSBE mentor and mentee forms',
  //   date: '2026-11',
  //   summary: 'Matching application forms that save to a database and email the team.',
  //   categories: ['Web development', 'Data engineering'],
  //   what: 'A pair of application forms for an NSBE mentorship program, embedded in a Squarespace site. The mentor form follows the same layout as the mentee form and adds its own fields, such as occupation and years in NSBE.',
  //   how: [
  //     'An applicant fills in the form on the Squarespace page',
  //     'Answers are saved to Firestore and uploads go to Firebase Storage',
  //     'A styled email notification goes to the program team',
  //   ],
  //   tools: [
  //     { name: 'JavaScript', use: 'Form logic inside a Squarespace code block' },
  //     { name: 'Firestore', use: 'Stores each application' },
  //     { name: 'Firebase Storage', use: 'Holds uploaded files' },
  //     { name: 'Trigger Email', use: 'Sends the notification' },
  //     { name: 'Squarespace', use: 'Hosts the page' },
  //   ],
  // },
  // {
  //   id: 'membership-login',
  //   title: 'Membership login and dues',
  //   date: '2026-11',
  //   summary: 'A login that sends each person to the right page based on their membership.',
  //   categories: ['Web development', 'Data engineering'],
  //   what: 'A login flow for a membership site. Verified members go straight to the members page, and accounts that have not been verified go to a page where they can pay dues.',
  //   how: [
  //     'Firebase Auth signs the person in',
  //     'The site reads the verified field on their Firestore profile',
  //     'Verified members see the members page; everyone else sees the dues page',
  //     'The design calls for a dues payment to set the account to verified and record an expiration date one year later',
  //   ],
  //   tools: [
  //     { name: 'JavaScript', use: 'Routing after login' },
  //     { name: 'Firebase Auth', use: 'Accounts and sign-in' },
  //     { name: 'Firestore', use: 'User profiles and verified status' },
  //     { name: 'Zeffy', use: 'Dues payments' },
  //   ],
  // },
  // {
  //   id: 'spark-kmeans',
  //   featured: 4,
  //   title: 'Clustering with Spark MLlib',
  //   date: '2026-11',
  //   summary: 'K-means clustering in PySpark, scored with the silhouette measure.',
  //   categories: ['Machine learning', 'Data engineering'],
  //   what: 'A graduate course project that prepares a dataset in PySpark, groups it into two clusters with MLlib, and measures how well separated those clusters are.',
  //   how: [
  //     'Set up Spark in a Colab notebook',
  //     'Preprocess the data',
  //     'Fit MLlib KMeans with k = 2',
  //     'Compute the silhouette score with ClusteringEvaluator',
  //   ],
  //   tools: [
  //     { name: 'Python' },
  //     { name: 'PySpark', use: 'Version 3.5.1' },
  //     { name: 'Spark MLlib', use: 'KMeans and ClusteringEvaluator' },
  //     { name: 'Google Colab', use: 'Notebook environment' },
  //   ],
  // },
  // {
  //   id: 'parallel-gradient-descent',
  //   title: 'Parallel gradient descent',
  //   date: '2026-10',
  //   summary: 'One nonlinear regression, trained four different parallel ways and compared.',
  //   categories: ['Parallel Computing', 'Machine Learning'],
  //   what: 'A graduate course project that takes a full-batch gradient descent program for nonlinear regression and splits its work across processes. The goal is to compare four ways for those processes to share results.',
  //   how: [
  //     'Each epoch, the training data is split among the processes',
  //     'Every process computes a local gradient',
  //     'The local gradients are combined and the model is updated once',
  //   ],
  //   details: {
  //     title: 'The versions compared',
  //     items: [
  //       'Sequential: the original program, used as the baseline',
  //       'Shared memory and Lock: the lock protects the shared gradient while results are added',
  //       'Pool: a group of workers returns gradients to the main process',
  //       'Queue: workers post gradients to a shared queue',
  //       'Pipe: each worker has its own channel to the main process',
  //     ],
  //   },
  //   tools: [
  //     { name: 'Python' },
  //     { name: 'NumPy', use: 'All of the math' },
  //     { name: 'Multiprocessing', use: 'Lock, Pool, Queue and Pipe' },
  //   ],
  // },
  // {
  //   id: 'parallel-kmeans',
  //   title: 'Parallel k-means on handwritten digits',
  //   date: '2026-10',
  //   summary: 'Sorting handwritten digits into ten groups with threads, processes and MPI.',
  //   categories: ['Parallel computing', 'Machine learning'],
  //   what: 'A graduate course project that builds k-means clustering (k = 10) for images of handwritten digits, then speeds it up in different ways to see what helps and why.',
  //   how: [
  //     'Write a sequential version as the baseline',
  //     'Parallelize it with threading and with multiprocessing, using 1, 2, 4 and 8 workers',
  //     'Parallelize both the assignment and update steps with mpi4py',
  //     'Compare runtimes and check whether the worker count changes the clusters',
  //   ],
  //   tools: [
  //     { name: 'Python' },
  //     { name: 'Threading', use: "Shows the effect of Python's GIL" },
  //     { name: 'Multiprocessing', use: 'Separate worker processes' },
  //     { name: 'Mpi4py', use: 'Message passing between processes' },
  //     { name: 'Scikit-learn', use: 'Digits dataset' },
  //   ],
  // },
  // {
  //   id: 'mpi-matrix-vector',
  //   title: 'Matrix multiplication on a cluster',
  //   date: '2026-10',
  //   summary: "Splitting a matrix across processes on UCF's Stokes cluster.",
  //   categories: ['Parallel computing'],
  //   what: "A graduate course project that multiplies a random matrix by a random vector in parallel, written for UCF's Stokes research computing cluster.",
  //   how: [
  //     'Broadcast the vector to every process',
  //     'Scatter the rows of the matrix among them',
  //     'Multiply each piece locally',
  //     'Gather the pieces into the final result',
  //   ],
  //   tools: [
  //     { name: 'Python' },
  //     { name: 'mpi4py', use: 'Broadcast, scatter and gather' },
  //     { name: 'Slurm', use: 'Job script for the cluster' },
  //     { name: 'Jupyter', use: 'Notebook work' },
  //   ],
  // },
  // {
  //   id: 'renewal-energy-models',
  //   title: 'Customer renewal and energy consumption models',
  //   date: '2026-07',
  //   featured: 1,
  //   result: '78.3% accuracy, 91.3% sensitivity',
  //   summary: 'Regression models that predict subscription renewals and energy use.',
  //   categories: ['Machine learning', 'Data engineering'],
  //   what: 'Two regression projects built on customer and energy datasets that I prepared with ETL. One predicts whether a customer will renew a subscription, and the other models energy consumption.',
  //   details: {
  //     title: 'Results',
  //     items: [
  //       'Renewal model: logistic regression with 78.3% accuracy and 91.3% sensitivity',
  //       'Energy model: AIC reduced from 3,607 to 3,433',
  //     ],
  //   },
  //   tools: [
  //     { name: 'ETL', use: 'Preparing both datasets' },
  //     { name: 'Logistic regression', section: 'Data and machine learning', use: 'Renewal model' },
  //   ],
  // },
  // {
  //   id: 'shopping-intent',
  //   title: 'Online shopping intent analysis',
  //   date: '2025-07',
  //   featured: 2,
  //   result: '89% accuracy',
  //   summary: 'Four classification models compared on e-commerce session data.',
  //   categories: ['Machine learning', 'Data engineering'],
  //   what: 'An analysis of session-based e-commerce data. I used ETL to prepare the data for analysis and feature engineering, then compared four models, reaching 89% accuracy.',
  //   tools: [
  //     { name: 'ETL', use: 'Preparing the session data' },
  //     { name: 'Random forest', section: 'Data and machine learning' },
  //     { name: 'SVM', section: 'Data and machine learning' },
  //     { name: 'KNN', section: 'Data and machine learning' },
  //     { name: 'Logistic regression', section: 'Data and machine learning' },
  //   ],
  // },
  // {
  //   id: 'bank-statement-reporting',
  //   title: 'Bank statement reporting and forecasting',
  //   date: '2024-01',
  //   period: 'January 2024 – Present',
  //   featured: 3,
  //   summary: 'Profit and loss reporting for any period, with spending forecasts.',
  //   categories: ['Data engineering', 'Machine learning'],
  //   what: 'An ongoing project that extracts, transforms and loads bank statement data into visualizations that break down profit and loss for any given period. Machine learning flags spending anomalies and forecasts trends by category.',
  //   tools: [
  //     { name: 'ETL', use: 'Loading bank statement data' },
  //     { name: 'Forecasting', use: 'Trends by category' },
    // ],
  // },
]

export const monthLabel = (d) => {
  const [y, m] = d.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

const countUp = (list) => {
  const n = new Map()
  list.forEach((x) => n.set(x, (n.get(x) || 0) + 1))
  return [...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
}

export const categories = countUp(projects.flatMap((p) => p.categories))
export const toolbox = countUp(projects.flatMap((p) => p.tools.map((t) => t.name)))
