import { useState } from 'react'
import './App.css'
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Layout } from './Layout';
import HomePage from './Pages/HomePage';
import ContactPage from './Pages/ContactPage';
import EventsPage from './Pages/EventsPage/EventsPage';
import EventDetailPage from './Pages/EventDetailPage';
import NewsletterPage from './Pages/NewsletterPage';
import NewsletterDetailPage from './Pages/NewsletterDetailPage';
import AboutUsPage from './Pages/AboutUsPage';
import AdminRedirect from './Components/AdminRedirect/AdminRedirect';

function App() {

  return (
    <>
       <Router>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/contact" element={<ContactPage/>} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/aboutUs" element={<AboutUsPage />} />
            <Route path="/aboutus" element={<AboutUsPage />} />
            <Route path="/events/:id" element={<EventDetailPage />} />
            <Route path="/newsletter" element={<NewsletterPage />} />
            <Route path="/newsletter/:id" element={<NewsletterDetailPage />} />
          </Route>
          {/* Layout dışında: yönlendirme sırasında navbar/footer görünmesin */}
          <Route path="/admin" element={<AdminRedirect />} />
          <Route path="/login" element={<AdminRedirect />} />
        </Routes>
      </Router>
    </>
  )
}

export default App
