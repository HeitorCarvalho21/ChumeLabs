import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Navbar from './Navbar';
import ChatWidget from '../chat/ChatWidget';

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Navbar />
      <main className="pt-28 pb-20">
        <Outlet />
      </main>
      <ChatWidget />
    </div>
  );
}