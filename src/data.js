export const destinations = [
  {
    id: "goa",
    name: "Goa",
    country: "India",
    type: "Beach escape",
    cost: 12000,
    days: "3–5 days",
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=900&q=85",
    description: "Sunlit beaches, colourful cafés and slow coastal days."
  },
  {
    id: "manali",
    name: "Manali",
    country: "Himachal Pradesh, India",
    type: "Mountain retreat",
    cost: 16000,
    days: "4–6 days",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=900&q=85",
    description: "Mountain views, pine forests and cosy cafés."
  },
  {
    id: "jaipur",
    name: "Jaipur",
    country: "Rajasthan, India",
    type: "Culture & heritage",
    cost: 9000,
    days: "2–4 days",
    image: "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?w=900&q=85",
    description: "Explore grand forts, local markets and royal architecture."
  },
  {
    id: "kerala",
    name: "Kerala",
    country: "India",
    type: "Nature getaway",
    cost: 18000,
    days: "5–7 days",
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=900&q=85",
    description: "Quiet backwaters, green hills and peaceful scenery."
  },
  {
    id: "kashmir",
    name: "Kashmir",
    country: "India",
    type: "Scenic escape",
    cost: 22000,
    days: "5–7 days",
    image: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?w=900&q=85",
    description: "Beautiful valleys, lakes and unforgettable landscapes."
  },
  {
    id: "bali",
    name: "Bali",
    country: "Indonesia",
    type: "Island adventure",
    cost: 42000,
    days: "6–8 days",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=900&q=85",
    description: "Lush rice terraces, temples and tropical island life."
  }
];

export const starterTrips = [
  {
    id: "sample-trip",
    name: "A little Goa getaway",
    destination: "Goa",
    startDate: "2027-01-15",
    endDate: "2027-01-19",
    travellers: 2,
    budget: 25000,
    expenses: [
      { id: "e1", title: "Hotel advance", category: "Stay", amount: 4500 },
      { id: "e2", title: "Train tickets", category: "Transport", amount: 2200 }
    ],
    activities: [
      { id: "a1", day: "Day 1", title: "Check in and explore the beach", time: "04:00 PM" },
      { id: "a2", day: "Day 2", title: "Old Goa sightseeing", time: "10:00 AM" }
    ],
    checklist: ["Book accommodation", "Carry ID proof", "Pack sunscreen"]
  }
];
