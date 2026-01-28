import CrmMarketingReport from "./components/CrmMareketingReport";
import CurrentBalance from "./components/CurrentBalance";
import DeliveryAnalytics from "./components/DeliveryAnalytics";
import EarningReports from "./components/EarningReports";
import OverallBalance from "./components/OverallBalance";
import PaymentMethods from "./components/PaymentMethods";
import RecentProjects from "./components/RecentProjects";
import ReturnOnInvest from "./components/ReturnOnInvest";
import TotalFollowers from "./components/TotalFollowers";
import TotalIncome from "./components/TotalIncome";
import React from "react";

const crm = () => {
  return (
    <>
      <div className="grid grid-cols-12 gap-30">
        <div className="lg:col-span-8 col-span-12">
          <OverallBalance />
        </div>
        <div className="lg:col-span-4 col-span-12">
          <ReturnOnInvest />
        </div>
        <div className="lg:col-span-4 col-span-12">
          <TotalFollowers />
        </div>
        <div className="lg:col-span-4 col-span-12">
          <TotalIncome />
        </div>
        <div className="lg:col-span-4 col-span-12">
          <CurrentBalance />
        </div>
        <div className="lg:col-span-5 col-span-12">
          <CrmMarketingReport />
        </div>
        <div className="lg:col-span-7 col-span-12">
          <PaymentMethods />
        </div>
        <div className="col-span-12">
          <RecentProjects />
        </div>
        <div className="lg:col-span-8 col-span-12">
          <DeliveryAnalytics />
        </div>
        <div className="lg:col-span-4 col-span-12">
          <EarningReports />
        </div>
      </div>
    </>
  );
};
export default crm;
