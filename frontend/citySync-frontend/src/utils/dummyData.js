export const complaints = [
  {
    id: "CS-1092",
    category: "Infrastructure",
    title: "Large Pothole on Main St.",
    description: "There is a massive pothole in the right lane near the intersection of Main and 4th. It's causing damage to vehicles and creating a hazard.",
    priority: "High",
    status: "In Progress",
    department: "Public Works",
    date: "2024-04-10T08:30:00Z",
    location: { lat: 21.1438, lng: 79.0620, address: "WHC Road, Dharampeth" },
    image: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&q=80&w=600",
    updates: [
      { date: "2024-04-10T09:00:00Z", message: "Complaint received and assigned to Public Works." },
      { date: "2024-04-11T10:15:00Z", message: "Crew dispatched to assess the damage." },
    ]
  },
  {
    id: "CS-1093",
    category: "Sanitation",
    title: "Overflowing Garbage Bins",
    description: "The public garbage bins at the community park have not been emptied in days and are overflowing.",
    priority: "Medium",
    status: "Pending",
    department: "Sanitation",
    date: "2024-04-11T14:20:00Z",
    location: { lat: 21.1466, lng: 79.0820, address: "Sitabuldi Main Road, Sitabuldi" },
    image: null,
    updates: [
      { date: "2024-04-11T14:25:00Z", message: "Complaint received and logged." }
    ]
  },
  {
    id: "CS-1094",
    category: "Safety",
    title: "Broken Streetlight",
    description: "Streetlight is completely out on the residential block, making it very dark and unsafe at night.",
    priority: "High",
    status: "Resolved",
    department: "Utility Services",
    date: "2024-04-09T18:45:00Z",
    location: { lat: 21.1600, lng: 79.0849, address: "Residency Road, Sadar" },
    image: "https://images.unsplash.com/photo-1519086111429-07faeeac0bc8?auto=format&fit=crop&q=80&w=600",
    updates: [
      { date: "2024-04-09T19:00:00Z", message: "Complaint logged." },
      { date: "2024-04-10T08:00:00Z", message: "Technician assigned." },
      { date: "2024-04-10T16:30:00Z", message: "Bulb replaced and wiring checked. Issue resolved." }
    ]
  },
  {
    id: "CS-1095",
    category: "Traffic",
    title: "Malfunctioning Traffic Light",
    description: "Traffic light at the main intersection is stuck on red for the eastbound lanes.",
    priority: "Urgent",
    status: "Pending",
    department: "Traffic Control",
    date: "2024-04-11T18:00:00Z",
    location: { lat: 21.1275, lng: 79.1245, address: "Great Nag Road, Nandanvan" },
    image: null,
    updates: [
      { date: "2024-04-11T18:05:00Z", message: "Automated alert received from traffic system, cross-referenced with user report." }
    ]
  }
];

export const stats = {
  total: 1248,
  pending: 142,
  inProgress: 356,
  resolved: 750,
  urgent: 12
};
