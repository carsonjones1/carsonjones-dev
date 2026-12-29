// Facts about you and the site, used on every page.
// A link left as '' is hidden.
export const site = {
  name: 'Carson Jones',
  // Writing is hidden for now. To bring it back, set this to true
  // and rename src/pages/_writing to src/pages/writing.
  showWriting: false,
  // Google Analytics. Put your Measurement ID here (it looks like 'G-XXXXXXXXXX').
  // The dashboard is at analytics.google.com. While this is '', nothing is tracked.
  analytics: 'G-FXYFEG6XCV',
  description:
    "Finance and supply chain student at the University of South Carolina who notices what's missing and builds it.",
  location: 'Columbia, South Carolina',
  links: {
    email: 'mailto:carsonreidjones@gmail.com',
    linkedin: 'https://www.linkedin.com/in/carsonjones28',
    resume: '/resume.pdf',
  },
};
