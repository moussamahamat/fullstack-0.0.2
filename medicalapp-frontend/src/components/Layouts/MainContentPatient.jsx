import React from "react";
import NavbarPatient from "../NavbarPatient";
import SidebarPatient from "../SidebarPatient";
import Footer from "../Footer";

const MainContentPatient = ({ children }) => {
  return (
    <div className="flex flex-col flex-1 min-h-screen md:ml-64">
      <NavbarPatient />
      <SidebarPatient />
      <main className=" p-4 min-h-screen">
        {children}
      </main>
    </div>
  );
};

export default MainContentPatient;
