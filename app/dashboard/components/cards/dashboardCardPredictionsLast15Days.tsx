'use client'
import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Prediction } from '@prisma/client';

ChartJS.register(ArcElement, Tooltip, Legend);

type Props = {
  data: {
    name: string;
    dob: string;
    dream: string;
  }
}

const DashboardCardPredictionsLast15Days = ({ data }: Props) => {


  const DougnutData = {
    labels: ['Red', 'Blue', 'Cyan'],
    datasets: [
      {
        data: [data?.dream, data?.name, data?.dob],
        backgroundColor: ['#FF6249', '#5C6DFF', '#18BAFF'],
        hoverBackgroundColor: ['#FF6249', '#5C6DFF', '#18BAFF'],
      },
    ],
  };

  const options = {
    plugins: {
      legend: {
        display: false, // Hide the legend
      },
      tooltip: {
        enabled: false, // Disable tooltips
      },
    },
  };

  return (
    <div className={`bg-white p-8 rounded-xl flex flex-col h-full`}>
      <p className="font-bold">Last 15 Days</p>
      <div className="flex justify-between items-center">
        <div className="flex-[50%] flex flex-col">
          <div className="flex items-center gap-2">
            <div className="rounded-full h-2 w-2 bg-[#5C6DFF]" />
            Name
          </div>
          <div className="flex items-center gap-2">
            <div className="rounded-full h-2 w-2 bg-[#18BAFF]" />
            Date of Birth
          </div>
          <div className="flex items-center gap-2">
            <div className="rounded-full h-2 w-2 bg-[#FF6249]" />
            Dream
          </div>
        </div>
        <div className="flex-[50%] h-32">
          <Doughnut data={DougnutData} options={options} />
        </div>
      </div>
    </div>
  );
};

export default DashboardCardPredictionsLast15Days;