/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  Calendar, 
  MessageSquare, 
  GraduationCap, 
  ClipboardCheck, 
  Phone, 
  Mail, 
  MapPin,
  Menu,
  X,
  Send,
  Plus,
  Search,
  BookMarked,
  Sparkles,
  Bot,
  Inbox,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";

// --- Types ---
type Tab = 'dashboard' | 'reports' | 'attendance' | 'assessment' | 'bookstore' | 'meetings' | 'complains' | 'faculty' | 'contact' | 'ai-assistant' | 'admin';

interface Faculty {
  id: string;
  name: string;
  subject: string;
  email: string;
}

interface StudentReport {
  id: string;
  name: string;
  grade: string;
  marks: number;
  attendance: string;
  assessment: string;
  email: string;
  phone: string;
  address: string;
  dob: string;
  academicHistory: { year: string, grade: string, marks: number }[];
  attendanceRecord: { month: string, percentage: number }[];
}

// --- Mock Data ---
const INITIAL_FACULTY: Faculty[] = [
  { id: '1', name: 'Dr. Sarah Wilson', subject: 'Mathematics', email: 'sarah.w@modernpublic.edu' },
  { id: '2', name: 'Mr. James Chen', subject: 'Physics', email: 'james.c@modernpublic.edu' },
  { id: '3', name: 'Ms. Emily Brown', subject: 'English Literature', email: 'emily.b@modernpublic.edu' },
];

const INITIAL_STUDENT_REPORTS: StudentReport[] = [
  { 
    id: '101', 
    name: 'Alice Johnson', 
    grade: '10th', 
    marks: 85, 
    attendance: '95%', 
    assessment: 'Excellent',
    email: 'alice.j@student.edu',
    phone: '785-800-1111',
    address: '123 Maple St, Springfield',
    dob: '2008-05-15',
    academicHistory: [
      { year: '2024', grade: '9th', marks: 88 },
      { year: '2023', grade: '8th', marks: 92 }
    ],
    attendanceRecord: [
      { month: 'Jan', percentage: 98 },
      { month: 'Feb', percentage: 94 },
      { month: 'Mar', percentage: 95 }
    ]
  },
  { 
    id: '102', 
    name: 'Bob Smith', 
    grade: '10th', 
    marks: 72, 
    attendance: '88%', 
    assessment: 'Good',
    email: 'bob.s@student.edu',
    phone: '785-800-2222',
    address: '456 Oak Ave, Springfield',
    dob: '2008-08-22',
    academicHistory: [
      { year: '2024', grade: '9th', marks: 70 },
      { year: '2023', grade: '8th', marks: 75 }
    ],
    attendanceRecord: [
      { month: 'Jan', percentage: 85 },
      { month: 'Feb', percentage: 90 },
      { month: 'Mar', percentage: 88 }
    ]
  },
  { 
    id: '103', 
    name: 'Charlie Davis', 
    grade: '10th', 
    marks: 91, 
    attendance: '98%', 
    assessment: 'Outstanding',
    email: 'charlie.d@student.edu',
    phone: '785-800-3333',
    address: '789 Pine Rd, Springfield',
    dob: '2008-02-10',
    academicHistory: [
      { year: '2024', grade: '9th', marks: 94 },
      { year: '2023', grade: '8th', marks: 90 }
    ],
    attendanceRecord: [
      { month: 'Jan', percentage: 100 },
      { month: 'Feb', percentage: 98 },
      { month: 'Mar', percentage: 98 }
    ]
  },
];

const BOOKS = [
  { id: 'b1', title: 'Advanced Mathematics', price: '$25', stock: 15 },
  { id: 'b2', title: 'World History', price: '$20', stock: 8 },
  { id: 'b3', title: 'Modern Science', price: '$30', stock: 12 },
];

// --- Components ---

const Logo = ({ className = "w-10 h-10" }: { className?: string }) => (
  <div className={`relative flex items-center justify-center ${className}`}>
    <div className="absolute inset-0 bg-blue-600 rounded-xl rotate-6 opacity-20"></div>
    <div className="absolute inset-0 bg-blue-600 rounded-xl -rotate-3 opacity-40"></div>
    <div className="relative bg-blue-600 rounded-xl p-2 shadow-lg flex items-center justify-center">
      <GraduationCap className="text-white" size={24} />
    </div>
  </div>
);

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
      active 
        ? 'bg-blue-600 text-white shadow-md' 
        : 'text-gray-600 hover:bg-blue-50 hover:text-blue-600'
    }`}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </button>
);

const Card = ({ title, children, icon: Icon, className = "" }: { title: string, children: React.ReactNode, icon?: any, className?: string }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className={`bg-white p-6 rounded-xl shadow-sm border border-gray-100 ${className}`}
  >
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
      {Icon && <Icon className="text-blue-500" size={20} />}
    </div>
    {children}
  </motion.div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [faculty, setFaculty] = useState<Faculty[]>(INITIAL_FACULTY);
  const [reports, setReports] = useState<StudentReport[]>(INITIAL_STUDENT_REPORTS);
  const [complains, setComplains] = useState<{ id: string, title: string, content: string, date: string }[]>([]);
  const [meetings, setMeetings] = useState<{ id: string, parentName: string, date: string, time: string, reason: string }[]>([]);
  
  const [newFacultyName, setNewFacultyName] = useState('');
  const [newFacultySubject, setNewFacultySubject] = useState('');
  
  const [newReport, setNewReport] = useState({ name: '', grade: '', marks: '', attendance: '', assessment: '' });
  const [newComplain, setNewComplain] = useState({ title: '', content: '' });
  const [newMeeting, setNewMeeting] = useState({ parentName: '', date: '', time: '', reason: '' });
  
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [orderStatus, setOrderStatus] = useState<string | null>(null);
  const [aiInput, setAiInput] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [allSubmissions, setAllSubmissions] = useState<{ contacts: any[], complains: any[], meetings: any[] }>({ contacts: [], complains: [], meetings: [] });
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  const fetchSubmissions = async () => {
    try {
      const res = await fetch('/api/submissions');
      if (res.ok) {
        const data = await res.json();
        setAllSubmissions(data);
      }
    } catch (err) {
      console.error("Failed to fetch submissions", err);
    }
  };

  React.useEffect(() => {
    if (activeTab === 'admin') {
      fetchSubmissions();
    }
  }, [activeTab]);

  const handleAiAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiInput.trim()) return;
    
    setIsAiLoading(true);
    setAiResponse('');
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: aiInput,
        config: {
          systemInstruction: "You are an AI assistant for Modern Public School. You help parents, students, and teachers with information about school management, academic reports, and general school queries. Be professional, helpful, and concise. The school's mobile number is 7858003712 and contact email is ranjeetdurve20@gmail.com.",
        },
      });
      setAiResponse(response.text || "I'm sorry, I couldn't generate a response.");
    } catch (error) {
      console.error("AI Error:", error);
      setAiResponse("Sorry, there was an error processing your request. Please try again later.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleAddReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReport.name || !newReport.grade) return;
    const report: StudentReport = {
      id: Date.now().toString(),
      name: newReport.name,
      grade: newReport.grade,
      marks: Number(newReport.marks) || 0,
      attendance: newReport.attendance || '0%',
      assessment: newReport.assessment || 'N/A',
      email: `${newReport.name.toLowerCase().replace(' ', '.')}@student.edu`,
      phone: '785-000-0000',
      address: 'N/A',
      dob: '2008-01-01',
      academicHistory: [],
      attendanceRecord: []
    };
    setReports([...reports, report]);
    setNewReport({ name: '', grade: '', marks: '', attendance: '', assessment: '' });
  };

  const handleAddComplain = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComplain.title || !newComplain.content) return;
    
    try {
      await fetch('/api/complain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newComplain)
      });
      setComplains([{ id: Date.now().toString(), ...newComplain, date: new Date().toLocaleDateString() }, ...complains]);
      setNewComplain({ title: '', content: '' });
      setIsSubmitted(true);
      setTimeout(() => setIsSubmitted(false), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMeeting.parentName || !newMeeting.date) return;

    try {
      await fetch('/api/meeting', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMeeting)
      });
      setMeetings([{ id: Date.now().toString(), ...newMeeting }, ...meetings]);
      setNewMeeting({ parentName: '', date: '', time: '', reason: '' });
      setIsSubmitted(true);
      setTimeout(() => setIsSubmitted(false), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOrderBook = (title: string) => {
    setOrderStatus(`Order placed for "${title}" successfully!`);
    setTimeout(() => setOrderStatus(null), 3000);
  };

  const handleAddFaculty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFacultyName || !newFacultySubject) return;
    const newMember: Faculty = {
      id: Date.now().toString(),
      name: newFacultyName,
      subject: newFacultySubject,
      email: `${newFacultyName.toLowerCase().replace(' ', '.')}@modernpublic.edu`
    };
    setFaculty([...faculty, newMember]);
    setNewFacultyName('');
    setNewFacultySubject('');
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm)
      });
      setIsSubmitted(true);
      setTimeout(() => setIsSubmitted(false), 3000);
      setContactForm({ name: '', email: '', message: '' });
    } catch (err) {
      console.error(err);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card title="Total Students" icon={Users}>
              <p className="text-3xl font-bold text-blue-600">1,240</p>
              <p className="text-sm text-gray-500 mt-1">+12% from last month</p>
            </Card>
            <Card title="Average Attendance" icon={ClipboardCheck}>
              <p className="text-3xl font-bold text-green-600">94.2%</p>
              <p className="text-sm text-gray-500 mt-1">Target: 95%</p>
            </Card>
            <Card title="Upcoming Meetings" icon={Calendar}>
              <p className="text-3xl font-bold text-orange-600">4</p>
              <p className="text-sm text-gray-500 mt-1">Next: Parent-Teacher Meet (Fri)</p>
            </Card>
            <div className="md:col-span-2 lg:col-span-3">
              <Card title="School Overview">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <p className="text-gray-600 leading-relaxed">
                      Modern Public School is committed to academic excellence and holistic development. Our campus features state-of-the-art laboratories, a comprehensive library, and extensive sports facilities.
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <p className="text-xs text-blue-600 font-bold uppercase tracking-wider">Faculty</p>
                        <p className="text-xl font-bold text-gray-800">{faculty.length} Experts</p>
                      </div>
                      <div className="bg-green-50 p-4 rounded-lg">
                        <p className="text-xs text-green-600 font-bold uppercase tracking-wider">Success Rate</p>
                        <p className="text-xl font-bold text-gray-800">98%</p>
                      </div>
                    </div>
                  </div>
                  <div className="h-48 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-100 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent"></div>
                    <div className="flex flex-col items-center">
                      <GraduationCap size={48} className="text-blue-200 mb-2" />
                      <p className="text-blue-400 font-medium text-sm">Campus Activity Monitor</p>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        );
      case 'reports':
      case 'attendance':
      case 'assessment':
        const selectedStudent = reports.find(r => r.id === selectedStudentId);
        return (
          <div className="space-y-6">
            <AnimatePresence mode="wait">
              {selectedStudent ? (
                <motion.div
                  key="profile"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <Card 
                    title={`Student Profile: ${selectedStudent.name}`} 
                    icon={Users}
                    className="border-blue-200 ring-1 ring-blue-100"
                  >
                    <button 
                      onClick={() => setSelectedStudentId(null)}
                      className="mb-6 text-sm text-blue-600 font-medium hover:underline flex items-center"
                    >
                      ← Back to Student List
                    </button>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      <div className="space-y-6">
                        <div className="flex flex-col items-center p-6 bg-gray-50 rounded-xl border border-gray-100">
                          <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                            <Users size={40} className="text-blue-600" />
                          </div>
                          <h3 className="text-xl font-bold text-gray-800">{selectedStudent.name}</h3>
                          <p className="text-gray-500 font-medium">{selectedStudent.grade} Grade</p>
                        </div>
                        
                        <div className="space-y-4">
                          <h4 className="font-bold text-gray-800 border-b pb-2">Personal Information</h4>
                          <div className="space-y-2">
                            <div className="flex items-center space-x-3 text-sm">
                              <Mail size={16} className="text-gray-400" />
                              <span className="text-gray-600">{selectedStudent.email}</span>
                            </div>
                            <div className="flex items-center space-x-3 text-sm">
                              <Phone size={16} className="text-gray-400" />
                              <span className="text-gray-600">{selectedStudent.phone}</span>
                            </div>
                            <div className="flex items-center space-x-3 text-sm">
                              <MapPin size={16} className="text-gray-400" />
                              <span className="text-gray-600">{selectedStudent.address}</span>
                            </div>
                            <div className="flex items-center space-x-3 text-sm">
                              <Calendar size={16} className="text-gray-400" />
                              <span className="text-gray-600">DOB: {selectedStudent.dob}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="md:col-span-2 space-y-8">
                        <div>
                          <h4 className="font-bold text-gray-800 mb-4 flex items-center">
                            <GraduationCap size={20} className="mr-2 text-blue-500" />
                            Academic History
                          </h4>
                          <div className="bg-gray-50 rounded-xl overflow-hidden border border-gray-100">
                            <table className="w-full text-left text-sm">
                              <thead className="bg-gray-100">
                                <tr>
                                  <th className="py-2 px-4 font-semibold text-gray-600">Year</th>
                                  <th className="py-2 px-4 font-semibold text-gray-600">Grade</th>
                                  <th className="py-2 px-4 font-semibold text-gray-600">Marks (%)</th>
                                </tr>
                              </thead>
                              <tbody>
                                {selectedStudent.academicHistory.map((h, i) => (
                                  <tr key={i} className="border-t border-gray-100">
                                    <td className="py-2 px-4 text-gray-700">{h.year}</td>
                                    <td className="py-2 px-4 text-gray-700">{h.grade}</td>
                                    <td className="py-2 px-4 font-bold text-blue-600">{h.marks}%</td>
                                  </tr>
                                ))}
                                <tr className="border-t border-gray-100 bg-blue-50/50">
                                  <td className="py-2 px-4 text-gray-700 font-bold">Current</td>
                                  <td className="py-2 px-4 text-gray-700 font-bold">{selectedStudent.grade}</td>
                                  <td className="py-2 px-4 font-bold text-blue-600">{selectedStudent.marks}%</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>

                        <div>
                          <h4 className="font-bold text-gray-800 mb-4 flex items-center">
                            <ClipboardCheck size={20} className="mr-2 text-green-500" />
                            Attendance Records
                          </h4>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                            {selectedStudent.attendanceRecord.map((a, i) => (
                              <div key={i} className="p-4 bg-white border border-gray-100 rounded-lg shadow-sm">
                                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">{a.month}</p>
                                <p className="text-xl font-bold text-green-600">{a.percentage}%</p>
                              </div>
                            ))}
                            <div className="p-4 bg-green-600 text-white rounded-lg shadow-md">
                              <p className="text-xs font-bold uppercase tracking-wider opacity-80">Overall</p>
                              <p className="text-xl font-bold">{selectedStudent.attendance}</p>
                            </div>
                          </div>
                        </div>

                        <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                          <h4 className="font-bold text-blue-800 mb-2">Teacher's Assessment</h4>
                          <p className="text-blue-700 text-sm italic">"{selectedStudent.assessment}"</p>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ) : (
                <motion.div
                  key="list"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-6"
                >
                  <Card title="Add Student Report" icon={Plus}>
                    <form onSubmit={handleAddReport} className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                      <input
                        type="text"
                        placeholder="Student Name"
                        className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={newReport.name}
                        onChange={(e) => setNewReport({ ...newReport, name: e.target.value })}
                      />
                      <input
                        type="text"
                        placeholder="Grade"
                        className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={newReport.grade}
                        onChange={(e) => setNewReport({ ...newReport, grade: e.target.value })}
                      />
                      <input
                        type="number"
                        placeholder="Marks (%)"
                        className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={newReport.marks}
                        onChange={(e) => setNewReport({ ...newReport, marks: e.target.value })}
                      />
                      <input
                        type="text"
                        placeholder="Attendance"
                        className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={newReport.attendance}
                        onChange={(e) => setNewReport({ ...newReport, attendance: e.target.value })}
                      />
                      <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                        Add Report
                      </button>
                    </form>
                  </Card>

                  <Card title="Student Performance Reports">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-gray-100">
                            <th className="py-3 px-4 font-semibold text-gray-600">Student Name</th>
                            <th className="py-3 px-4 font-semibold text-gray-600">Grade</th>
                            <th className="py-3 px-4 font-semibold text-gray-600">Marks (%)</th>
                            <th className="py-3 px-4 font-semibold text-gray-600">Attendance</th>
                            <th className="py-3 px-4 font-semibold text-gray-600">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {reports.map((report) => (
                            <tr key={report.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                              <td className="py-3 px-4 text-gray-800 font-medium">{report.name}</td>
                              <td className="py-3 px-4 text-gray-600">{report.grade}</td>
                              <td className="py-3 px-4">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  report.marks >= 90 ? 'bg-green-100 text-green-700' : 
                                  report.marks >= 80 ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'
                                }`}>
                                  {report.marks}%
                                </span>
                              </td>
                              <td className="py-3 px-4 text-gray-600">{report.attendance}</td>
                              <td className="py-3 px-4">
                                <button 
                                  onClick={() => setSelectedStudentId(report.id)}
                                  className="text-blue-600 hover:text-blue-800 text-sm font-bold flex items-center"
                                >
                                  View Profile
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      case 'bookstore':
        return (
          <div className="space-y-6">
            <AnimatePresence>
              {orderStatus && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-green-100 text-green-700 p-4 rounded-lg font-medium text-center"
                >
                  {orderStatus}
                </motion.div>
              )}
            </AnimatePresence>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {BOOKS.map(book => (
                <div key={book.id}>
                  <Card title={book.title} icon={BookMarked}>
                    <div className="flex justify-between items-end mt-4">
                      <div>
                        <p className="text-2xl font-bold text-gray-900">{book.price}</p>
                        <p className="text-sm text-gray-500">Stock: {book.stock} units</p>
                      </div>
                      <button 
                        onClick={() => handleOrderBook(book.title)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors"
                      >
                        Order Now
                      </button>
                    </div>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        );
      case 'faculty':
        return (
          <div className="space-y-6">
            <Card title="Add New Faculty">
              <form onSubmit={handleAddFaculty} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <input
                  type="text"
                  placeholder="Faculty Name"
                  className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={newFacultyName}
                  onChange={(e) => setNewFacultyName(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Subject"
                  className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={newFacultySubject}
                  onChange={(e) => setNewFacultySubject(e.target.value)}
                />
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center justify-center space-x-2 hover:bg-blue-700 transition-colors">
                  <Plus size={18} />
                  <span>Add Faculty</span>
                </button>
              </form>
            </Card>
            <Card title="Faculty List">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {faculty.map(member => (
                  <div key={member.id} className="p-4 border border-gray-100 rounded-lg bg-gray-50">
                    <h4 className="font-bold text-gray-800">{member.name}</h4>
                    <p className="text-sm text-blue-600 font-medium">{member.subject}</p>
                    <p className="text-xs text-gray-500 mt-1">{member.email}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        );
      case 'contact':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card title="Get in Touch">
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                  <textarea
                    required
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  ></textarea>
                </div>
                <button 
                  type="submit" 
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold flex items-center justify-center space-x-2 hover:bg-blue-700 transition-colors"
                >
                  <Send size={18} />
                  <span>Send Message</span>
                </button>
                <AnimatePresence>
                  {isSubmitted && (
                    <motion.p 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-green-600 text-center font-medium"
                    >
                      Thank you! Your message has been sent.
                    </motion.p>
                  )}
                </AnimatePresence>
              </form>
            </Card>
            <div className="space-y-6">
              <Card title="Contact Information">
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <div className="bg-blue-100 p-3 rounded-full text-blue-600">
                      <Phone size={20} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Mobile Number</p>
                      <p className="text-lg font-bold text-gray-800">7858003712</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="bg-blue-100 p-3 rounded-full text-blue-600">
                      <Mail size={20} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Email Address</p>
                      <p className="text-lg font-bold text-gray-800">ranjeetdurve20@gmail.com</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="bg-blue-100 p-3 rounded-full text-blue-600">
                      <MapPin size={20} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Location</p>
                      <p className="text-lg font-bold text-gray-800">123 Education Lane, Knowledge City</p>
                    </div>
                  </div>
                </div>
              </Card>
              <Card title="School Hours">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Monday - Friday</span>
                    <span className="font-bold text-gray-800">8:00 AM - 3:00 PM</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Saturday</span>
                    <span className="font-bold text-gray-800">8:00 AM - 12:00 PM</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Sunday</span>
                    <span className="font-bold text-red-500">Closed</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        );
      case 'ai-assistant':
        return (
          <div className="max-w-3xl mx-auto space-y-6">
            <Card title="AI School Assistant" icon={Sparkles}>
              <p className="text-gray-600 mb-6">
                Ask our AI assistant anything about Modern Public School, academic reports, or general inquiries.
              </p>
              <form onSubmit={handleAiAsk} className="space-y-4">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Ask a question..."
                    className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                  />
                  <button 
                    disabled={isAiLoading}
                    type="submit" 
                    className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center space-x-2"
                  >
                    {isAiLoading ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <Send size={18} />
                    )}
                    <span>Ask</span>
                  </button>
                </div>
              </form>
            </Card>

            {aiResponse && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card title="Assistant Response" icon={Bot} className="bg-blue-50 border-blue-100">
                  <div className="prose prose-blue max-w-none text-gray-800 leading-relaxed whitespace-pre-wrap">
                    {aiResponse}
                  </div>
                </Card>
              </motion.div>
            )}
          </div>
        );
      case 'complains':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card title="Submit a Complain" icon={MessageSquare}>
              <form onSubmit={handleAddComplain} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newComplain.title}
                    onChange={(e) => setNewComplain({ ...newComplain, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Details</label>
                  <textarea
                    required
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newComplain.content}
                    onChange={(e) => setNewComplain({ ...newComplain, content: e.target.value })}
                  ></textarea>
                </div>
                <button type="submit" className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors">
                  Submit Complain
                </button>
                {isSubmitted && <p className="text-green-600 text-center font-medium">Complain submitted successfully.</p>}
              </form>
            </Card>
            <Card title="Recent Complains">
              <div className="space-y-4">
                {complains.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No complains submitted yet.</p>
                ) : (
                  complains.map(c => (
                    <div key={c.id} className="p-4 border border-gray-100 rounded-lg bg-gray-50">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-gray-800">{c.title}</h4>
                        <span className="text-xs text-gray-400">{c.date}</span>
                      </div>
                      <p className="text-sm text-gray-600">{c.content}</p>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        );
      case 'meetings':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card title="Schedule Parent-Teacher Meeting" icon={Calendar}>
              <form onSubmit={handleAddMeeting} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Parent Name</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newMeeting.parentName}
                    onChange={(e) => setNewMeeting({ ...newMeeting, parentName: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                    <input
                      type="date"
                      required
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={newMeeting.date}
                      onChange={(e) => setNewMeeting({ ...newMeeting, date: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                    <input
                      type="time"
                      required
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={newMeeting.time}
                      onChange={(e) => setNewMeeting({ ...newMeeting, time: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newMeeting.reason}
                    onChange={(e) => setNewMeeting({ ...newMeeting, reason: e.target.value })}
                  />
                </div>
                <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
                  Schedule Meeting
                </button>
                {isSubmitted && <p className="text-green-600 text-center font-medium">Meeting scheduled successfully.</p>}
              </form>
            </Card>
            <Card title="Scheduled Meetings">
              <div className="space-y-4">
                {meetings.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No meetings scheduled yet.</p>
                ) : (
                  meetings.map(m => (
                    <div key={m.id} className="p-4 border border-gray-100 rounded-lg bg-gray-50">
                      <h4 className="font-bold text-gray-800">{m.parentName}</h4>
                      <div className="flex space-x-4 text-xs text-blue-600 font-medium mt-1">
                        <span>{m.date}</span>
                        <span>{m.time}</span>
                      </div>
                      {m.reason && <p className="text-sm text-gray-600 mt-2">{m.reason}</p>}
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        );
      case 'admin':
        return (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card title="Total Contacts" icon={Inbox}>
                <p className="text-3xl font-bold text-blue-600">{allSubmissions.contacts.length}</p>
              </Card>
              <Card title="Total Complains" icon={MessageSquare}>
                <p className="text-3xl font-bold text-red-600">{allSubmissions.complains.length}</p>
              </Card>
              <Card title="Total Meetings" icon={Calendar}>
                <p className="text-3xl font-bold text-green-600">{allSubmissions.meetings.length}</p>
              </Card>
            </div>

            <Card title="Recent Contact Submissions" icon={Inbox}>
              <div className="space-y-4">
                {allSubmissions.contacts.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No contact submissions yet.</p>
                ) : (
                  allSubmissions.contacts.map((c: any) => (
                    <div key={c.id} className="p-4 border border-gray-100 rounded-lg bg-gray-50">
                      <div className="flex justify-between items-start">
                        <h4 className="font-bold text-gray-800">{c.name}</h4>
                        <span className="text-xs text-gray-400">{new Date(c.date).toLocaleString()}</span>
                      </div>
                      <p className="text-sm text-blue-600">{c.email}</p>
                      <p className="text-sm text-gray-600 mt-2 italic">"{c.message}"</p>
                    </div>
                  ))
                )}
              </div>
            </Card>

            <Card title="Recent Complains" icon={MessageSquare}>
              <div className="space-y-4">
                {allSubmissions.complains.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No complains yet.</p>
                ) : (
                  allSubmissions.complains.map((c: any) => (
                    <div key={c.id} className="p-4 border border-gray-100 rounded-lg bg-gray-50">
                      <div className="flex justify-between items-start">
                        <h4 className="font-bold text-gray-800">{c.title}</h4>
                        <span className="text-xs text-gray-400">{new Date(c.date).toLocaleString()}</span>
                      </div>
                      <p className="text-sm text-gray-600 mt-2">{c.content}</p>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside 
        className={`${
          isSidebarOpen ? 'w-72' : 'w-20'
        } bg-white border-r border-gray-200 transition-all duration-300 hidden md:flex flex-col`}
      >
        <div className="p-6 flex items-center space-x-3">
          <Logo />
          {isSidebarOpen && (
            <div className="flex flex-col">
              <span className="font-black text-xl text-gray-900 tracking-tighter leading-none">MODERN</span>
              <span className="font-bold text-xs text-blue-600 tracking-widest">PUBLIC SCHOOL</span>
            </div>
          )}
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          <SidebarItem icon={LayoutDashboard} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <SidebarItem icon={ClipboardCheck} label="Reports" active={activeTab === 'reports'} onClick={() => setActiveTab('reports')} />
          <SidebarItem icon={BookOpen} label="Book Store" active={activeTab === 'bookstore'} onClick={() => setActiveTab('bookstore')} />
          <SidebarItem icon={Calendar} label="Meetings" active={activeTab === 'meetings'} onClick={() => setActiveTab('meetings')} />
          <SidebarItem icon={MessageSquare} label="Complains" active={activeTab === 'complains'} onClick={() => setActiveTab('complains')} />
          <SidebarItem icon={Sparkles} label="AI Assistant" active={activeTab === 'ai-assistant'} onClick={() => setActiveTab('ai-assistant')} />
          <SidebarItem icon={Users} label="Faculty" active={activeTab === 'faculty'} onClick={() => setActiveTab('faculty')} />
          <SidebarItem icon={Phone} label="Contact" active={activeTab === 'contact'} onClick={() => setActiveTab('contact')} />
          <SidebarItem icon={ShieldCheck} label="Received Info" active={activeTab === 'admin'} onClick={() => setActiveTab('admin')} />
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center space-x-3 p-2">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs">
              AD
            </div>
            {isSidebarOpen && (
              <div>
                <p className="text-sm font-bold text-gray-800">Admin User</p>
                <p className="text-xs text-gray-500">Super Admin</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="text-gray-500 hover:text-blue-600 transition-colors md:block hidden"
            >
              <Menu size={24} />
            </button>
            <div className="md:hidden">
              <Logo className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 capitalize">{activeTab}</h2>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Search..." 
                className="pl-10 pr-4 py-2 bg-gray-100 border-none rounded-full text-sm focus:ring-2 focus:ring-blue-500 w-64"
              />
            </div>
            <div className="flex items-center space-x-2 text-gray-600">
              <Phone size={18} />
              <span className="font-bold text-sm">7858003712</span>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Mobile Navigation (Bottom Bar) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around p-2 z-50">
        <button onClick={() => setActiveTab('dashboard')} className={`p-2 rounded-lg ${activeTab === 'dashboard' ? 'text-blue-600 bg-blue-50' : 'text-gray-400'}`}>
          <LayoutDashboard size={24} />
        </button>
        <button onClick={() => setActiveTab('reports')} className={`p-2 rounded-lg ${activeTab === 'reports' ? 'text-blue-600 bg-blue-50' : 'text-gray-400'}`}>
          <ClipboardCheck size={24} />
        </button>
        <button onClick={() => setActiveTab('faculty')} className={`p-2 rounded-lg ${activeTab === 'faculty' ? 'text-blue-600 bg-blue-50' : 'text-gray-400'}`}>
          <Users size={24} />
        </button>
        <button onClick={() => setActiveTab('contact')} className={`p-2 rounded-lg ${activeTab === 'contact' ? 'text-blue-600 bg-blue-50' : 'text-gray-400'}`}>
          <Phone size={24} />
        </button>
      </div>
    </div>
  );
}
