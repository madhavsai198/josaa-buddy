const mongoose = require('mongoose');
const dotenv = require('dotenv');
const College = require('../models/College');
const Cutoff = require('../models/Cutoff');

// Load env variables
dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/josaa-buddy';

const colleges = [
  // 23 IITs
  { name: 'Indian Institute of Technology Madras', code: 'iit-madras', type: 'IIT', state: 'Tamil Nadu', nirf: 1, averagePackage: 21.0, highestPackage: 120, codingCulture: 'Brilliant coding culture, robotics and research groups.', hostelFacilities: 'Excellent hostels, rich green cover.' },
  { name: 'Indian Institute of Technology Delhi', code: 'iit-delhi', type: 'IIT', state: 'Delhi', nirf: 2, averagePackage: 22.8, highestPackage: 140, codingCulture: 'Exceptional competitive programming, top developers.', hostelFacilities: 'Modern and dense hostel rooms, LAN cables.' },
  { name: 'Indian Institute of Technology Bombay', code: 'iit-bombay', type: 'IIT', state: 'Maharashtra', nirf: 3, averagePackage: 23.5, highestPackage: 150, codingCulture: 'Outstanding. Top finishes in ICPC and open source.', hostelFacilities: 'Scenic Lakeside rooms, sports courts.' },
  { name: 'Indian Institute of Technology Kanpur', code: 'iit-kanpur', type: 'IIT', state: 'Uttar Pradesh', nirf: 4, averagePackage: 22.0, highestPackage: 135, codingCulture: 'Pioneers in competitive programming, computer science research.', hostelFacilities: 'Spacious campus, great sports complexes.' },
  { name: 'Indian Institute of Technology Kharagpur', code: 'iit-kharagpur', type: 'IIT', state: 'West Bengal', nirf: 6, averagePackage: 20.5, highestPackage: 130, codingCulture: 'Largest developer ecosystem, active tech societies.', hostelFacilities: 'Single seater rooms for seniors, great messes.' },
  { name: 'Indian Institute of Technology Roorkee', code: 'iit-roorkee', type: 'IIT', state: 'Uttarakhand', nirf: 5, averagePackage: 18.5, highestPackage: 110, codingCulture: 'Very strong app and software development culture.', hostelFacilities: 'Historic hostels, top library facilities.' },
  { name: 'Indian Institute of Technology Guwahati', code: 'iit-guwahati', type: 'IIT', state: 'Assam', nirf: 7, averagePackage: 18.0, highestPackage: 105, codingCulture: 'Great CP culture, active web development cells.', hostelFacilities: 'Beautiful scenic rooms, clean food court.' },
  { name: 'Indian Institute of Technology Hyderabad', code: 'iit-hyderabad', type: 'IIT', state: 'Telangana', nirf: 8, averagePackage: 17.5, highestPackage: 95, codingCulture: 'Cutting-edge AI/ML coding culture, active hackathons.', hostelFacilities: 'Modern futuristic hostels, highly comfortable.' },
  { name: 'Indian Institute of Technology Indore', code: 'iit-indore', type: 'IIT', state: 'Madhya Pradesh', nirf: 14, averagePackage: 16.2, highestPackage: 80, codingCulture: 'Good CP culture, active coding club.', hostelFacilities: 'Five-star style single unit apartments.' },
  { name: 'Indian Institute of Technology BHU Varanasi', code: 'iit-bhu', type: 'IIT', state: 'Uttar Pradesh', nirf: 15, averagePackage: 17.0, highestPackage: 90, codingCulture: 'Top ICPC performance, active open-source forums.', hostelFacilities: 'Historic hostels, spacious campus grounds.' },
  { name: 'Indian Institute of Technology ISM Dhanbad', code: 'iit-dhanbad', type: 'IIT', state: 'Jharkhand', nirf: 17, averagePackage: 15.5, highestPackage: 78, codingCulture: 'Phenomenal coding culture, strong alumni network.', hostelFacilities: 'Decent hostels, very active student clubs.' },
  { name: 'Indian Institute of Technology Bhubaneswar', code: 'iit-bhubaneswar', type: 'IIT', state: 'Odisha', nirf: 27, averagePackage: 14.5, highestPackage: 70, codingCulture: 'Growing tech and CP clubs.', hostelFacilities: 'Standard single occupancy rooms, good Wi-Fi.' },
  { name: 'Indian Institute of Technology Gandhinagar', code: 'iit-gandhinagar', type: 'IIT', state: 'Gujarat', nirf: 18, averagePackage: 15.0, highestPackage: 75, codingCulture: 'Brilliant design and development workspace.', hostelFacilities: 'Fully air-conditioned hostels, top-tier food.' },
  { name: 'Indian Institute of Technology Ropar', code: 'iit-ropar', type: 'IIT', state: 'Punjab', nirf: 22, averagePackage: 14.8, highestPackage: 72, codingCulture: 'Active competitive programming clubs.', hostelFacilities: 'Sleek new hostel blocks, good sports arena.' },
  { name: 'Indian Institute of Technology Patna', code: 'iit-patna', type: 'IIT', state: 'Bihar', nirf: 41, averagePackage: 14.0, highestPackage: 68, codingCulture: 'Outstanding competitive coding culture.', hostelFacilities: 'Spacious rooms, great local food options.' },
  { name: 'Indian Institute of Technology Mandi', code: 'iit-mandi', type: 'IIT', state: 'Himachal Pradesh', nirf: 33, averagePackage: 13.8, highestPackage: 65, codingCulture: 'Great coding hackathons set amidst the hills.', hostelFacilities: 'Beautiful mountain views, clean campus.' },
  { name: 'Indian Institute of Technology Jodhpur', code: 'iit-jodhpur', type: 'IIT', state: 'Rajasthan', nirf: 30, averagePackage: 13.5, highestPackage: 62, codingCulture: 'Top IoT and robotics coding communities.', hostelFacilities: 'Eco-friendly rooms, air-cooling systems.' },
  { name: 'Indian Institute of Technology Tirupati', code: 'iit-tirupati', type: 'IIT', state: 'Andhra Pradesh', nirf: 59, averagePackage: 11.5, highestPackage: 50, codingCulture: 'Growing software and tech development cell.', hostelFacilities: 'Brand new transit campus hostels.' },
  { name: 'Indian Institute of Technology Palakkad', code: 'iit-palakkad', type: 'IIT', state: 'Kerala', nirf: 68, averagePackage: 11.2, highestPackage: 48, codingCulture: 'Active software dev community.', hostelFacilities: 'Scenic green hostels, clean messes.' },
  { name: 'Indian Institute of Technology Dharwad', code: 'iit-dharwad', type: 'IIT', state: 'Karnataka', nirf: 93, averagePackage: 11.0, highestPackage: 45, codingCulture: 'Increasing focus on development and open source.', hostelFacilities: 'Brand new buildings, beautiful climate.' },
  { name: 'Indian Institute of Technology Bhilai', code: 'iit-bhilai', type: 'IIT', state: 'Chhattisgarh', nirf: 81, averagePackage: 11.5, highestPackage: 46, codingCulture: 'Active engineering clubs and workshops.', hostelFacilities: 'Modern hostel blocks, full Wi-Fi support.' },
  { name: 'Indian Institute of Technology Goa', code: 'iit-goa', type: 'IIT', state: 'Goa', nirf: 90, averagePackage: 11.8, highestPackage: 47, codingCulture: 'Good CP groups, active coding events.', hostelFacilities: 'Shared campus rooms, beautiful beaches nearby.' },
  { name: 'Indian Institute of Technology Jammu', code: 'iit-jammu', type: 'IIT', state: 'Jammu and Kashmir', nirf: 100, averagePackage: 10.8, highestPackage: 42, codingCulture: 'Active coding workshops, smart software cells.', hostelFacilities: 'Excellent mountain-valley views, clean hostels.' },

  // 31 NITs
  { name: 'National Institute of Technology Trichy', code: 'nit-trichy', type: 'NIT', state: 'Tamil Nadu', nirf: 9, averagePackage: 15.8, highestPackage: 75, codingCulture: 'Outstanding competitive coding culture.', hostelFacilities: 'Huge campus, multiple food courts.' },
  { name: 'National Institute of Technology Surathkal', code: 'nit-surathkal', type: 'NIT', state: 'Karnataka', nirf: 12, averagePackage: 14.5, highestPackage: 68, codingCulture: 'Beachside hackathons, active dev groups.', hostelFacilities: 'Private beach access, decent hostel rooms.' },
  { name: 'National Institute of Technology Rourkela', code: 'nit-rourkela', type: 'NIT', state: 'Odisha', nirf: 16, averagePackage: 15.0, highestPackage: 70, codingCulture: 'Brilliant technical coding clubs.', hostelFacilities: 'Large clean hostels, scenic lawns.' },
  { name: 'National Institute of Technology Warangal', code: 'nit-warangal', type: 'NIT', state: 'Telangana', nirf: 21, averagePackage: 17.2, highestPackage: 88, codingCulture: 'Exceptional placements, rigorous coding camps.', hostelFacilities: 'Very large hostel structures, multiple messes.' },
  { name: 'Motilal Nehru National Institute of Technology Allahabad', code: 'nit-allahabad', type: 'NIT', state: 'Uttar Pradesh', nirf: 49, averagePackage: 13.8, highestPackage: 60, codingCulture: 'Exceptional coding culture, top software placement.', hostelFacilities: 'Standard rooms, great sports setups.' },
  { name: 'Visvesvaraya National Institute of Technology Nagpur', code: 'nit-nagpur', type: 'NIT', state: 'Maharashtra', nirf: 41, averagePackage: 12.5, highestPackage: 55, codingCulture: 'Strong technical cells, active coding events.', hostelFacilities: 'Comfortable hostel rooms, massive green campus.' },
  { name: 'National Institute of Technology Calicut', code: 'nit-calicut', type: 'NIT', state: 'Kerala', nirf: 23, averagePackage: 13.0, highestPackage: 58, codingCulture: 'Active open source and developer community.', hostelFacilities: 'Lush green hostels, standard Keralite menus.' },
  { name: 'Malaviya National Institute of Technology Jaipur', code: 'nit-jaipur', type: 'NIT', state: 'Rajasthan', nirf: 37, averagePackage: 12.8, highestPackage: 54, codingCulture: 'Active coding and tech communities.', hostelFacilities: 'Beautiful architectural hostels, great mess.' },
  { name: 'National Institute of Technology Kurukshetra', code: 'nit-kurukshetra', type: 'NIT', state: 'Haryana', nirf: 58, averagePackage: 11.8, highestPackage: 50, codingCulture: 'Good coding and software placements.', hostelFacilities: 'Standard hostels, active sports tracks.' },
  { name: 'National Institute of Technology Silchar', code: 'nit-silchar', type: 'NIT', state: 'Assam', nirf: 40, averagePackage: 12.0, highestPackage: 52, codingCulture: 'Phenomenal coding stats, highly active CP community.', hostelFacilities: 'Scenic lakes inside campus, spacious rooms.' },
  { name: 'National Institute of Technology Durgapur', code: 'nit-durgapur', type: 'NIT', state: 'West Bengal', nirf: 43, averagePackage: 11.5, highestPackage: 48, codingCulture: 'Very strong coding club, active hackathons.', hostelFacilities: 'Decent hostels, good local food.' },
  { name: 'Sardar Vallabhbhai National Institute of Technology Surat', code: 'nit-surat', type: 'NIT', state: 'Gujarat', nirf: 65, averagePackage: 11.0, highestPackage: 46, codingCulture: 'Growing tech and cp communities.', hostelFacilities: 'Large rooms, active student life.' },
  { name: 'Dr. B. R. Ambedkar National Institute of Technology Jalandhar', code: 'nit-jalandhar', type: 'NIT', state: 'Punjab', nirf: 72, averagePackage: 10.8, highestPackage: 45, codingCulture: 'Good programming interest groups.', hostelFacilities: 'Standard hostels, clean food.' },
  { name: 'National Institute of Technology Meghalaya', code: 'nit-meghalaya', type: 'NIT', state: 'Meghalaya', nirf: 72, averagePackage: 9.5, highestPackage: 38, codingCulture: 'Tech clubs, growing CP culture.', hostelFacilities: 'Scenic hostels, serene atmosphere.' },
  { name: 'National Institute of Technology Patna', code: 'nit-patna', type: 'NIT', state: 'Bihar', nirf: 56, averagePackage: 9.8, highestPackage: 40, codingCulture: 'Active coding and tech cells.', hostelFacilities: 'Ganga river view, dense campus.' },
  { name: 'National Institute of Technology Raipur', code: 'nit-raipur', type: 'NIT', state: 'Chhattisgarh', nirf: 70, averagePackage: 9.5, highestPackage: 38, codingCulture: 'Active tech clubs.', hostelFacilities: 'Standard hostel accommodations.' },
  { name: 'National Institute of Technology Srinagar', code: 'nit-srinagar', type: 'NIT', state: 'Jammu and Kashmir', nirf: 82, averagePackage: 9.2, highestPackage: 36, codingCulture: 'Coding clubs and workshops.', hostelFacilities: 'Cold weather amenities, beautiful location.' },
  { name: 'Maulana Azad National Institute of Technology Bhopal', code: 'nit-bhopal', type: 'NIT', state: 'Madhya Pradesh', nirf: 80, averagePackage: 11.5, highestPackage: 46, codingCulture: 'Good placements, active dev clubs.', hostelFacilities: 'Massive campus, decent hostels.' },
  { name: 'National Institute of Technology Agartala', code: 'nit-agartala', type: 'NIT', state: 'Tripura', nirf: 91, averagePackage: 9.0, highestPackage: 35, codingCulture: 'Technical clubs and CP interest.', hostelFacilities: 'Spacious campus blocks, green sites.' },
  { name: 'National Institute of Technology Goa', code: 'nit-goa', type: 'NIT', state: 'Goa', nirf: 90, averagePackage: 9.5, highestPackage: 38, codingCulture: 'Active coding bootcamps.', hostelFacilities: 'Decent new infrastructure.' },
  { name: 'National Institute of Technology Jamshedpur', code: 'nit-jamshedpur', type: 'NIT', state: 'Jharkhand', nirf: 101, averagePackage: 10.5, highestPackage: 42, codingCulture: 'Very active CP clubs, strong placement trends.', hostelFacilities: 'Sleek new hostel towers.' },
  { name: 'National Institute of Technology Manipur', code: 'nit-manipur', type: 'NIT', state: 'Manipur', nirf: 150, averagePackage: 8.5, highestPackage: 30, codingCulture: 'Basic programming cells.', hostelFacilities: 'Hilly terrain, standard rooms.' },
  { name: 'National Institute of Technology Mizoram', code: 'nit-mizoram', type: 'NIT', state: 'Mizoram', nirf: 160, averagePackage: 8.2, highestPackage: 28, codingCulture: 'Standard engineering tech workshops.', hostelFacilities: 'Temporary setups, clean rooms.' },
  { name: 'National Institute of Technology Nagaland', code: 'nit-nagaland', type: 'NIT', state: 'Nagaland', nirf: 170, averagePackage: 8.1, highestPackage: 26, codingCulture: 'Coding workshops.', hostelFacilities: 'Green scenic campus.' },
  { name: 'National Institute of Technology Puducherry', code: 'nit-puducherry', type: 'NIT', state: 'Puducherry', nirf: 128, averagePackage: 8.8, highestPackage: 32, codingCulture: 'Tech cell, active developers.', hostelFacilities: 'Coastal climate, new hostel designs.' },
  { name: 'National Institute of Technology Sikkim', code: 'nit-sikkim', type: 'NIT', state: 'Sikkim', nirf: 180, averagePackage: 8.3, highestPackage: 28, codingCulture: 'Basic tech clubs.', hostelFacilities: 'Extremely clean mountain hostels.' },
  { name: 'National Institute of Technology Arunachal Pradesh', code: 'nit-arunachal', type: 'NIT', state: 'Arunachal Pradesh', nirf: 190, averagePackage: 8.0, highestPackage: 25, codingCulture: 'Basic computer science activities.', hostelFacilities: 'Hilly campus, standard setup.' },
  { name: 'National Institute of Technology Delhi', code: 'nit-delhi', type: 'NIT', state: 'Delhi', nirf: 51, averagePackage: 12.2, highestPackage: 55, codingCulture: 'Highly active coding culture, close to NCR hubs.', hostelFacilities: 'New smart hostel complexes.' },
  { name: 'National Institute of Technology Uttarakhand', code: 'nit-uttarakhand', type: 'NIT', state: 'Uttarakhand', nirf: 150, averagePackage: 8.6, highestPackage: 32, codingCulture: 'Growing computer science club.', hostelFacilities: 'Beautiful landscape, transit hostels.' },
  { name: 'National Institute of Technology Hamirpur', code: 'nit-hamirpur', type: 'NIT', state: 'Himachal Pradesh', nirf: 128, averagePackage: 9.8, highestPackage: 40, codingCulture: 'Very active programming clubs, scenic campus.', hostelFacilities: 'Beautiful pine forest surroundings.' },
  { name: 'National Institute of Technology Andhra Pradesh', code: 'nit-andhra', type: 'NIT', state: 'Andhra Pradesh', nirf: 140, averagePackage: 8.5, highestPackage: 30, codingCulture: 'Growing coding culture, new workshops.', hostelFacilities: 'Brand new hostels, full infrastructure.' },

  // 26 IIITs
  { name: 'Indian Institute of Information Technology Allahabad', code: 'iiit-allahabad', type: 'IIIT', state: 'Uttar Pradesh', nirf: 80, averagePackage: 20.2, highestPackage: 90, codingCulture: 'Extremely rigorous competitive coding. Industry leaders.', hostelFacilities: 'Air-conditioned rooms, full Wi-Fi support.' },
  { name: 'ABV-Indian Institute of Information Technology and Management Gwalior', code: 'iiit-gwalior', type: 'IIIT', state: 'Madhya Pradesh', nirf: 88, averagePackage: 16.5, highestPackage: 65, codingCulture: 'Excellent coding culture, major GSoC hub.', hostelFacilities: 'Modern hostels, clean lawns.' },
  { name: 'Indian Institute of Information Technology, Design and Manufacturing Jabalpur', code: 'iiit-jabalpur', type: 'IIIT', state: 'Madhya Pradesh', nirf: 97, averagePackage: 14.2, highestPackage: 52, codingCulture: 'Strong development and design coding environment.', hostelFacilities: 'Triple & single occupancy, scenic hill views.' },
  { name: 'Indian Institute of Information Technology, Design and Manufacturing Kancheepuram', code: 'iiit-kancheepuram', type: 'IIIT', state: 'Tamil Nadu', nirf: 101, averagePackage: 12.0, highestPackage: 45, codingCulture: 'Growing software and design-centered dev groups.', hostelFacilities: 'Clean hostel rooms, close to Chennai hubs.' },
  { name: 'Indian Institute of Information Technology, Design and Manufacturing Kurnool', code: 'iiit-kurnool', type: 'IIIT', state: 'Andhra Pradesh', nirf: 150, averagePackage: 10.5, highestPackage: 38, codingCulture: 'Growing tech and coding clubs.', hostelFacilities: 'Modern hostels, clean canteen.' },
  { name: 'Indian Institute of Information Technology Sri City', code: 'iiit-sricity', type: 'IIIT', state: 'Andhra Pradesh', nirf: 130, averagePackage: 12.5, highestPackage: 46, codingCulture: 'Top industry connections, active developer cells.', hostelFacilities: 'Comfortable housing, dynamic student life.' },
  { name: 'Indian Institute of Information Technology Vadodara', code: 'iiit-vadodara', type: 'IIIT', state: 'Gujarat', nirf: 140, averagePackage: 11.8, highestPackage: 42, codingCulture: 'Active coding club, strong placement metrics.', hostelFacilities: 'Standard amenities, good internet.' },
  { name: 'Indian Institute of Information Technology Kota', code: 'iiit-kota', type: 'IIIT', state: 'Rajasthan', nirf: 150, averagePackage: 11.2, highestPackage: 40, codingCulture: 'Increasing focus on development, CP cells.', hostelFacilities: 'Shared campus with MNIT, great infrastructure.' },
  { name: 'Indian Institute of Information Technology Guwahati', code: 'iiit-guwahati', type: 'IIIT', state: 'Assam', nirf: 160, averagePackage: 11.5, highestPackage: 41, codingCulture: 'Growing programming and app development community.', hostelFacilities: 'Modern rooms, good quality food.' },
  { name: 'Indian Institute of Information Technology Kalyani', code: 'iiit-kalyani', type: 'IIIT', state: 'West Bengal', nirf: 180, averagePackage: 9.2, highestPackage: 32, codingCulture: 'Basic coding groups, focus on software dev.', hostelFacilities: 'Decent local accommodation.' },
  { name: 'Indian Institute of Information Technology Una', code: 'iiit-una', type: 'IIIT', state: 'Himachal Pradesh', nirf: 170, averagePackage: 10.8, highestPackage: 36, codingCulture: 'Active software dev community, coding events.', hostelFacilities: 'Clean hill view hostel blocks.' },
  { name: 'Indian Institute of Information Technology Sonepat', code: 'iiit-sonepat', type: 'IIIT', state: 'Haryana', nirf: 180, averagePackage: 11.0, highestPackage: 38, codingCulture: 'Active computer engineering clubs.', hostelFacilities: 'Standard amenities, close to Delhi NCR.' },
  { name: 'Indian Institute of Information Technology Dharwad', code: 'iiit-dharwad', type: 'IIIT', state: 'Karnataka', nirf: 190, averagePackage: 9.5, highestPackage: 34, codingCulture: 'Increasing developer interest groups.', hostelFacilities: 'Brand new infrastructure, full Wi-Fi.' },
  { name: 'Indian Institute of Information Technology Kottayam', code: 'iiit-kottayam', type: 'IIIT', state: 'Kerala', nirf: 150, averagePackage: 10.2, highestPackage: 35, codingCulture: 'Growing software development cells.', hostelFacilities: 'Clean scenic green hostels.' },
  { name: 'Indian Institute of Information Technology Manipur', code: 'iiit-manipur', type: 'IIIT', state: 'Manipur', nirf: 200, averagePackage: 8.2, highestPackage: 25, codingCulture: 'Standard engineering coding clubs.', hostelFacilities: 'Decent mountain valley environment.' },
  { name: 'Indian Institute of Information Technology Nagpur', code: 'iiit-nagpur', type: 'IIIT', state: 'Maharashtra', nirf: 150, averagePackage: 11.5, highestPackage: 40, codingCulture: 'Active developer community, hackathons.', hostelFacilities: 'Excellent smart city hostels.' },
  { name: 'Indian Institute of Information Technology Pune', code: 'iiit-pune', type: 'IIIT', state: 'Maharashtra', nirf: 130, averagePackage: 12.8, highestPackage: 45, codingCulture: 'Highly active coding and app-building cells.', hostelFacilities: 'Standard hostels, close to IT parks.' },
  { name: 'Indian Institute of Information Technology Ranchi', code: 'iiit-ranchi', type: 'IIIT', state: 'Jharkhand', nirf: 180, averagePackage: 9.8, highestPackage: 32, codingCulture: 'Growing competitive programming interest.', hostelFacilities: 'Standard setups.' },
  { name: 'Indian Institute of Information Technology Surat', code: 'iiit-surat', type: 'IIIT', state: 'Gujarat', nirf: 160, averagePackage: 10.5, highestPackage: 35, codingCulture: 'Software engineering focus.', hostelFacilities: 'Good connectivity, comfortable rooms.' },
  { name: 'Indian Institute of Information Technology Bhopal', code: 'iiit-bhopal', type: 'IIIT', state: 'Madhya Pradesh', nirf: 170, averagePackage: 10.0, highestPackage: 34, codingCulture: 'Active coding and tech interest groups.', hostelFacilities: 'Shared hostels, clean messes.' },
  { name: 'Indian Institute of Information Technology Bhagalpur', code: 'iiit-bhagalpur', type: 'IIIT', state: 'Bihar', nirf: 190, averagePackage: 9.0, highestPackage: 30, codingCulture: 'Software engineering clubs.', hostelFacilities: 'Decent accommodations.' },
  { name: 'Indian Institute of Information Technology Agartala', code: 'iiit-agartala', type: 'IIIT', state: 'Tripura', nirf: 200, averagePackage: 8.5, highestPackage: 28, codingCulture: 'Basic programming cells.', hostelFacilities: 'Decent campus rooms.' },
  { name: 'Indian Institute of Information Technology Raichur', code: 'iiit-raichur', type: 'IIIT', state: 'Karnataka', nirf: 200, averagePackage: 8.8, highestPackage: 28, codingCulture: 'Increasing focus on software and dev.', hostelFacilities: 'Shared transit hostels.' },
  { name: 'Indian Institute of Information Technology Naya Raipur', code: 'iiit-nayaraipur', type: 'IIIT', state: 'Chhattisgarh', nirf: 110, averagePackage: 12.2, highestPackage: 43, codingCulture: 'Sleek new campus, active coding bootcamps.', hostelFacilities: 'Excellent new student rooms.' },
  { name: 'Indian Institute of Information Technology Lucknow', code: 'iiit-lucknow', type: 'IIIT', state: 'Uttar Pradesh', nirf: 95, averagePackage: 18.5, highestPackage: 62, codingCulture: 'Rigorous coding, outstanding placement stats.', hostelFacilities: 'Modern housing, full internet access.' },
  { name: 'Indian Institute of Information Technology Tiruchirappalli', code: 'iiit-trichy', type: 'IIIT', state: 'Tamil Nadu', nirf: 150, averagePackage: 9.5, highestPackage: 32, codingCulture: 'Developing programming groups.', hostelFacilities: 'Standard hostels, good campus facilities.' }
];

const seedDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Seed: Connected to Database...');

    // Clear old data
    await College.deleteMany({});
    await Cutoff.deleteMany({});
    console.log('Seed: Cleared existing Colleges and Cutoffs...');

    // Insert Colleges
    const insertedColleges = await College.insertMany(colleges);
    console.log(`Seed: Inserted ${insertedColleges.length} Colleges.`);

    // Map by code for simple lookup
    const collegeMap = {};
    insertedColleges.forEach(col => {
      collegeMap[col.code] = col._id;
    });

    const cutoffs = [];
    const years = [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];
    const categories = ['OPEN', 'OBC-NCL', 'SC', 'ST', 'EWS']; // Seed primary categories including ST and EWS

    console.log('Seed: Starting algorithmic generation of 10-year historical cutoffs for all 80 colleges...');

    for (const year of years) {
      for (const col of insertedColleges) {
        // Determine branch names to support
        let branches = [];
        if (col.type === 'IIIT') {
          branches = ['Computer Science and Engineering', 'Information Technology', 'Electronics and Communication Engineering'];
        } else {
          branches = ['Computer Science and Engineering', 'Electrical Engineering', 'Mechanical Engineering'];
        }

        // Base rank scale based on NIRF rank (ranges from 1 to 200)
        const nirfRank = col.nirf || 100;

        for (const branch of branches) {
          // Determine CSE base rank
          let baseCSE = 100;
          if (col.type === 'IIT') {
            baseCSE = 50 + (nirfRank * 300);
            if (col.code === 'iit-bombay') baseCSE = 60; // Explicit accuracy for top IIT
          } else {
            baseCSE = 1000 + (nirfRank * 350);
          }

          // Adjust base rank by branch
          let baseRank = baseCSE;
          if (branch === 'Electrical Engineering' || branch === 'Electronics and Communication Engineering') {
            baseRank = Math.round(baseCSE * 2.4);
          } else if (branch === 'Mechanical Engineering') {
            baseRank = Math.round(baseCSE * 4.2);
          } else if (branch === 'Information Technology') {
            baseRank = Math.round(baseCSE * 1.25);
          }

          // Generate for each category
          for (const category of categories) {
            let catRank = baseRank;
            if (category === 'OBC-NCL') {
              catRank = Math.round(baseRank * 0.28);
            } else if (category === 'SC') {
              catRank = Math.round(baseRank * 0.12);
            } else if (category === 'ST') {
              catRank = Math.round(baseRank * 0.06);
            } else if (category === 'EWS') {
              catRank = Math.round(baseRank * 0.18);
            }

            // Generate for each gender
            for (const gender of ['Gender-Neutral', 'Female-only']) {
              let genderRank = catRank;
              if (gender === 'Female-only') {
                genderRank = Math.round(catRank * 1.65);
              }

              // Determine quotas to generate
              let quotas = ['AI'];
              if (col.type === 'NIT') {
                quotas = ['OS', 'HS'];
              }

              for (const quota of quotas) {
                let finalRank = genderRank;
                if (quota === 'HS') {
                  finalRank = Math.round(genderRank * 1.85); // HS rank is higher/easier
                }

                // Add deterministic shift based on year
                // Ranks generally expand or contract slightly over time
                const yearDiff = year - 2020;
                const shiftScale = finalRank * 0.015;
                const variation = Math.round(
                  yearDiff * shiftScale + (Math.cos(year * 0.5) * shiftScale * 0.5)
                );

                let clRank = finalRank + variation;
                let opRank = Math.round(clRank * 0.72);

                if (opRank < 1) opRank = 1;
                if (clRank <= opRank) clRank = opRank + 5;

                // Push Round 6 cutoff
                cutoffs.push({
                  collegeId: col._id,
                  branchName: branch,
                  quota,
                  category,
                  gender,
                  round: 6,
                  openingRank: opRank,
                  closingRank: clRank,
                  year
                });

                // Add Round 1 for 2025
                if (year === 2025) {
                  cutoffs.push({
                    collegeId: col._id,
                    branchName: branch,
                    quota,
                    category,
                    gender,
                    round: 1,
                    openingRank: Math.max(1, Math.round(opRank * 0.88)),
                    closingRank: Math.max(2, Math.round(clRank * 0.9)),
                    year: 2025
                  });
                }
              }
            }
          }
        }
      }
    }

    console.log(`Seed: Inserting ${cutoffs.length} generated Cutoff records into MongoDB...`);
    // Insert in batches of 1000 to prevent network timeouts or memory spikes
    const batchSize = 1000;
    for (let i = 0; i < cutoffs.length; i += batchSize) {
      const batch = cutoffs.slice(i, i + batchSize);
      await Cutoff.insertMany(batch);
    }

    console.log(`Seed: Seeding completed successfully. Cleared and re-inserted ${insertedColleges.length} Colleges and ${cutoffs.length} Cutoff Records.`);
    mongoose.connection.close();
  } catch (err) {
    console.error('Seed: Error seeding database:', err);
    mongoose.connection.close();
  }
};

seedDB();
