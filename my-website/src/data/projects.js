// One entry per project, newest first. Cards, filters, search, the sidebar
// and the toolbox are all generated from this list.
//
// Optional fields (left out of the page when missing):
//   links:   [{ label: 'GitHub', url: 'https://...' }]
//   image:   'photo.jpg'          put the file in /public; replaces the drawing
//   why:     'Why I built it'
//   how:     ['step', 'step']
//   improve: ['What I would improve']
//   details: { title, items: [] } expandable section



/*

When entering a new project:

id: simple naming convention
title: Project Name
date: Date Completed in yyyy-mm format
summary: brief explanation of what the project is about
categories: what does this target, or its use case?
art: idkk....
what: Elaborate on the project usage
why: what was the motive to the create the project

*/


export const projects = [
  {
    id: 'rich-bite-delights',
    title: 'Rich Bite Delights website',
    date: '2026-12',
    summary: 'A website for my mini cheesecake brand, designed around our own photos and menu.',
    categories: ['Web development', 'Small business'],
    art: 'cakes',
    what: 'A website for Rich Bite Delights, the mini cheesecake brand I co-own in Orlando. It uses our own cheesecake photos and menu as the starting point for the design.',
    why: "I was inspired by Ferrero Rocher's AI \"Make It Gold\" gifting page and wanted that kind of experience for our cheesecakes.",
    tools: [{ name: 'Claude', use: 'Building the site' }],
  },
  {
    id: 'nsbe-forms',
    title: 'NSBE mentor and mentee forms',
    date: '2026-11',
    summary: 'Matching application forms that save to a database and email the team.',
    categories: ['Web development', 'Data engineering'],
    art: 'form',
    what: 'A pair of application forms for an NSBE mentorship program, embedded in a Squarespace site. The mentor form follows the same layout as the mentee form and adds its own fields, such as occupation and years in NSBE.',
    how: [
      'An applicant fills in the form on the Squarespace page',
      'Answers are saved to Firestore and uploads go to Firebase Storage',
      'A styled email notification goes to the program team',
    ],
    tools: [
      { name: 'JavaScript', use: 'Form logic inside a Squarespace code block' },
      { name: 'Firestore', use: 'Stores each application' },
      { name: 'Firebase Storage', use: 'Holds uploaded files' },
      { name: 'Trigger Email', use: 'Sends the notification' },
      { name: 'Squarespace', use: 'Hosts the page' },
    ],
  },
  {
    id: 'membership-login',
    title: 'Membership login and dues',
    date: '2026-11',
    summary: 'A login that sends each person to the right page based on their membership.',
    categories: ['Web development', 'Data engineering'],
    art: 'gate',
    what: 'A login flow for a membership site. Verified members go straight to the members page, and accounts that have not been verified go to a page where they can pay dues.',
    how: [
      'Firebase Auth signs the person in',
      'The site reads the verified field on their Firestore profile',
      'Verified members see the members page; everyone else sees the dues page',
      'The design calls for a dues payment to set the account to verified and record an expiration date one year later',
    ],
    tools: [
      { name: 'JavaScript', section: 'Languages', use: 'Routing after login' },
      { name: 'Firebase Auth', use: 'Accounts and sign-in' },
      { name: 'Firestore', use: 'User profiles and verified status' },
      { name: 'Zeffy', use: 'Dues payments' },
    ],
  },
  {
    id: 'spark-kmeans',
    title: 'Clustering with Spark MLlib',
    date: '2026-11',
    summary: 'K-means clustering in PySpark, scored with the silhouette measure.',
    categories: ['Machine learning', 'Data engineering'],
    art: 'two',
    what: 'A graduate course project that prepares a dataset in PySpark, groups it into two clusters with MLlib, and measures how well separated those clusters are.',
    how: [
      'Set up Spark in a Colab notebook',
      'Preprocess the data',
      'Fit MLlib KMeans with k = 2',
      'Compute the silhouette score with ClusteringEvaluator',
    ],
    tools: [
      { name: 'Python', section: 'Languages'},
      { name: 'PySpark', use: 'Version 3.5.1' },
      { name: 'Spark MLlib', use: 'KMeans and ClusteringEvaluator' },
      { name: 'Google Colab', use: 'Notebook environment' },
    ],
  },
  {
    id: 'parallel-gradient-descent',
    title: 'Parallel gradient descent',
    date: '2026-10',
    summary: 'One nonlinear regression, trained four different parallel ways and compared.',
    categories: ['Parallel computing', 'Machine learning'],
    art: 'curve',
    what: 'A graduate course project that takes a full-batch gradient descent program for nonlinear regression and splits its work across processes. The goal is to compare four ways for those processes to share results.',
    how: [
      'Each epoch, the training data is split among the processes',
      'Every process computes a local gradient',
      'The local gradients are combined and the model is updated once',
    ],
    details: {
      title: 'The versions compared',
      items: [
        'Sequential: the original program, used as the baseline',
        'Shared memory and Lock: the lock protects the shared gradient while results are added',
        'Pool: a group of workers returns gradients to the main process',
        'Queue: workers post gradients to a shared queue',
        'Pipe: each worker has its own channel to the main process',
      ],
    },
    tools: [
      { name: 'Python' },
      { name: 'NumPy', use: 'All of the math' },
      { name: 'multiprocessing', use: 'Lock, Pool, Queue and Pipe' },
    ],
  },
  {
    id: 'parallel-kmeans',
    title: 'Parallel k-means on handwritten digits',
    date: '2026-10',
    summary: 'Sorting handwritten digits into ten groups with threads, processes and MPI.',
    categories: ['Parallel computing', 'Machine learning'],
    art: 'ten',
    what: 'A graduate course project that builds k-means clustering (k = 10) for images of handwritten digits, then speeds it up in different ways to see what helps and why.',
    how: [
      'Write a sequential version as the baseline',
      'Parallelize it with threading and with multiprocessing, using 1, 2, 4 and 8 workers',
      'Parallelize both the assignment and update steps with mpi4py',
      'Compare runtimes and check whether the worker count changes the clusters',
    ],
    tools: [
      { name: 'Python' },
      { name: 'threading', use: "Shows the effect of Python's GIL" },
      { name: 'multiprocessing', use: 'Separate worker processes' },
      { name: 'mpi4py', use: 'Message passing between processes' },
      { name: 'scikit-learn', use: 'Digits dataset' },
    ],
  },
  {
    id: 'mpi-matrix-vector',
    title: 'Matrix multiplication on a cluster',
    date: '2026-10',
    summary: "Splitting a matrix across processes on UCF's Stokes cluster.",
    categories: ['Parallel computing'],
    art: 'matrix',
    what: "A graduate course project that multiplies a random matrix by a random vector in parallel, written for UCF's Stokes research computing cluster.",
    how: [
      'Broadcast the vector to every process',
      'Scatter the rows of the matrix among them',
      'Multiply each piece locally',
      'Gather the pieces into the final result',
    ],
    tools: [
      { name: 'Python' },
      { name: 'mpi4py', use: 'Broadcast, scatter and gather' },
      { name: 'Slurm', use: 'Job script for the cluster' },
      { name: 'Jupyter', use: 'Notebook work' },
    ],
  },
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
