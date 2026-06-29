import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { ChevronLeft, ChevronRight, X, Send, Search, Filter } from 'lucide-react';

// ==========================================
// LOCAL STORAGE & DUMMY DATA LOGIC
// ==========================================
const getTodayDate = () => {
  return new Date().toISOString().split('T')[0];
};

const getLeads = () => {
  const leads = JSON.parse(localStorage.getItem('pcb_leads')) || [];
  
  if (leads.length > 0 && (!leads[0].woNo || !leads[0].buyer || leads[0].remarks?.includes('Dummy lead record') || leads[0].currentStage === undefined || leads.length !== 36)) {
    localStorage.removeItem('pcb_leads');
  } else if (leads.length > 0) {
    return leads;
  }
  
  const dummyLeads = [];
  const baseDate = new Date();
  
  let leadCounter = 1;
  for (let stg = 0; stg <= 11; stg++) {
    for (let i = 0; i < 3; i++) {
      const dateObj = new Date(baseDate.getTime() - ((40 - leadCounter) * 86400000));
      const compDateObj = new Date(baseDate.getTime() + (leadCounter * 86400000));
      
      const lead = {
        id: `PLAN-${Date.now()}-${leadCounter}`,
        sn: `SN-${leadCounter.toString().padStart(3, '0')}`,
        buyer: `BUYER-${100 + leadCounter}`,
        woNo: `WO-${1000 + leadCounter}`,
        wResDate: dateObj.toISOString().split('T')[0],
        woDate: dateObj.toISOString().split('T')[0],
        woDespatchDate: compDateObj.toISOString().split('T')[0],
        qty: `${(i + 1) * 50}`,
        remarks: `Dummy production plan ${leadCounter}`,
        timestamp: new Date().toISOString(),
        currentStage: stg
      };

      for (let s = 1; s <= stg; s++) {
        lead[`stage${s}`] = {
          actualDate: compDateObj.toISOString().split('T')[0],
          status: leadCounter % 2 === 0 ? 'Completed' : 'Delayed',
          remarks: `Stage ${s} completed successfully`,
          timestamp: new Date().toISOString()
        };
        
        if (s === 8) {
          lead[`stage${s}`] = {
            actualDate: compDateObj.toISOString().split('T')[0],
            dayNeed: `Need ${i + 1} days`,
            remarks: `Stage ${s} completed successfully`,
            timestamp: new Date().toISOString()
          };
        }
      }
      
      dummyLeads.push(lead);
      leadCounter++;
    }
  }
  
  localStorage.setItem('pcb_leads', JSON.stringify(dummyLeads));
  return dummyLeads;
};

const saveLead = (updatedLead) => {
  const leads = getLeads();
  const index = leads.findIndex(l => l.id === updatedLead.id);
  if (index !== -1) {
    leads[index] = updatedLead;
    localStorage.setItem('pcb_leads', JSON.stringify(leads));
  } else {
    leads.push(updatedLead);
    localStorage.setItem('pcb_leads', JSON.stringify(leads));
  }
};

const formatDate = (dateString) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

// ==========================================
// COMPONENT
// ==========================================
export default function PackingMaterial_InHouse() {
  const stageNumber = 4;
  const stageName = "Packing Material In-House";
  const isDayNeeds = false;

  const [leads, setLeads] = useState(getLeads());
  const [activeTab, setActiveTab] = useState('pending'); // 'pending' or 'history'
  
  const [showDispatchModal, setShowDispatchModal] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [filters, setFilters] = useState({
    fromDate: '',
    toDate: ''
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(15);

  const [formData, setFormData] = useState({
    actualDate: getTodayDate(),
    status: 'In Progress',
    dayNeed: '',
    remarks: ''
  });

  useEffect(() => {
    setLeads(getLeads());
    setCurrentPage(1);
  }, [activeTab, searchQuery, filters]);

  const currentStatusLeads = leads.filter(l => {
    if (activeTab === 'pending') return l.currentStage === stageNumber - 1;
    return l.currentStage >= stageNumber;
  });

  const filteredLeads = currentStatusLeads.filter(l => {
    if (filters.fromDate && l.woDate < filters.fromDate) return false;
    if (filters.toDate && l.woDate > filters.toDate) return false;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const currentStageData = l[`stage${stageNumber}`] || {};
      return (
        (l.sn && l.sn.toLowerCase().includes(q)) ||
        (l.buyer && l.buyer.toLowerCase().includes(q)) ||
        (l.woNo && l.woNo.toLowerCase().includes(q)) ||
        (l.remarks && l.remarks.toLowerCase().includes(q)) ||
        (currentStageData.remarks && currentStageData.remarks.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const sortedLeads = [...filteredLeads].reverse();
  const totalPages = Math.ceil(sortedLeads.length / itemsPerPage);
  const paginatedLeads = sortedLeads.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleOpenDispatch = (lead) => {
    setSelectedLead(lead);
    setFormData({
      actualDate: getTodayDate(),
      status: 'In Progress',
      dayNeed: '',
      remarks: ''
    });
    setShowDispatchModal(true);
  };

  const handleSaveDispatch = (e) => {
    e.preventDefault();
    if (!selectedLead) return;

    const newStageData = {
      actualDate: formData.actualDate,
      remarks: formData.remarks,
      timestamp: new Date().toISOString()
    };

    if (isDayNeeds) {
      newStageData.dayNeed = formData.dayNeed;
    } else {
      newStageData.status = formData.status;
    }

    const updatedLead = {
      ...selectedLead,
      currentStage: stageNumber,
      [`stage${stageNumber}`]: newStageData
    };

    saveLead(updatedLead);
    setLeads(getLeads());
    setShowDispatchModal(false);
    toast.success(`Plan ${selectedLead.sn} updated successfully!`);
  };

  const getStageData = (lead) => lead[`stage${stageNumber}`] || {};

  return (
    <div className="p-0 sm:p-2 md:p-6 space-y-2 md:space-y-6 flex flex-col h-full min-h-0">
      
      {/* Header Row */}
      <div className="flex flex-col xl:flex-row items-start xl:items-center gap-2 xl:gap-3 w-full pb-1">
        <div className="flex gap-2 w-full xl:w-auto flex-shrink-0">
          <button
            onClick={() => setActiveTab('pending')}
            className={`flex-1 xl:flex-none px-6 text-xs md:text-sm font-semibold rounded-lg transition-all h-[32px] md:h-[38px] ${
              activeTab === 'pending'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
            }`}
          >
            Pending
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 xl:flex-none px-6 text-xs md:text-sm font-semibold rounded-lg transition-all h-[32px] md:h-[38px] ${
              activeTab === 'history'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
            }`}
          >
            History
          </button>
        </div>

        <div className="flex items-center gap-2 w-full xl:w-auto xl:flex-1">
          <div className="flex-1 w-full relative">
            <Search className="absolute left-2.5 top-[9px] md:top-[11px] text-gray-400" size={14} />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-lg md:rounded pl-8 pr-2 py-1.5 focus:outline-none focus:border-indigo-500 text-xs md:text-sm h-[32px] md:h-[38px]"
            />
          </div>
          <button
             onClick={() => setShowMobileFilters(!showMobileFilters)}
             className={`xl:hidden flex items-center justify-center rounded-lg shadow-sm h-[32px] w-[32px] flex-shrink-0 transition ${showMobileFilters ? 'bg-indigo-100 text-indigo-700 border-indigo-200' : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'}`}
          >
            <Filter size={14} />
          </button>
        </div>

        <div className={`${showMobileFilters ? 'grid' : 'hidden'} xl:flex grid-cols-2 xl:flex-row gap-2 w-full xl:w-auto xl:flex-[2.5] items-center`}>
          <input
            type="text"
            placeholder="W/O From Date"
            onFocus={(e) => (e.target.type = 'date')}
            onBlur={(e) => { if (!e.target.value) e.target.type = 'text'; }}
            value={filters.fromDate}
            onChange={(e) => setFilters({ ...filters, fromDate: e.target.value })}
            className="w-full bg-white border border-gray-300 rounded-lg md:rounded px-2 py-1.5 focus:outline-none focus:border-indigo-500 text-[11px] md:text-sm h-[32px] md:h-[38px]"
          />
          <input
            type="text"
            placeholder="W/O To Date"
            onFocus={(e) => (e.target.type = 'date')}
            onBlur={(e) => { if (!e.target.value) e.target.type = 'text'; }}
            value={filters.toDate}
            onChange={(e) => setFilters({ ...filters, toDate: e.target.value })}
            className="w-full bg-white border border-gray-300 rounded-lg md:rounded px-2 py-1.5 focus:outline-none focus:border-indigo-500 text-[11px] md:text-sm h-[32px] md:h-[38px]"
          />
        </div>
      </div>

      {/* Form Modal */}
      {showDispatchModal && selectedLead && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex flex-col items-center justify-center z-50 p-2 md:p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[95vh] md:max-h-[90vh] flex flex-col overflow-hidden">
            <div className="p-3 md:p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50 flex-shrink-0">
              <h2 className="text-base md:text-lg font-bold text-gray-900">{stageName} - {selectedLead.sn}</h2>
              <button type="button" onClick={() => setShowDispatchModal(false)} className="text-gray-400 hover:text-red-500 transition-colors">
                <X size={20} className="md:w-6 md:h-6" />
              </button>
            </div>
            <div className="p-4 md:p-6 overflow-y-auto flex-1 bg-slate-50/50">
              <form onSubmit={handleSaveDispatch} className="space-y-6">
                
                {/* Read Only Lead Details */}
                <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                  <h3 className="text-sm font-semibold text-gray-800 mb-3 border-b pb-2">Plan Information (Read Only)</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-[11px] md:text-sm">
                    <div>
                      <span className="block text-gray-500 mb-1">Serial No</span>
                      <span className="font-semibold text-indigo-600">{selectedLead.sn}</span>
                    </div>
                    <div>
                      <span className="block text-gray-500 mb-1">Buyer</span>
                      <span className="font-medium text-gray-900">{selectedLead.buyer}</span>
                    </div>
                    <div>
                      <span className="block text-gray-500 mb-1">W/O No</span>
                      <span className="font-medium text-gray-900">{selectedLead.woNo}</span>
                    </div>
                    <div>
                      <span className="block text-gray-500 mb-1">W/RES Date</span>
                      <span className="font-medium text-gray-900">{formatDate(selectedLead.wResDate)}</span>
                    </div>
                    <div>
                      <span className="block text-gray-500 mb-1">W/O Date</span>
                      <span className="font-medium text-gray-900">{formatDate(selectedLead.woDate)}</span>
                    </div>
                    <div>
                      <span className="block text-gray-500 mb-1">W/O Despatch Date</span>
                      <span className="font-medium text-emerald-600">{formatDate(selectedLead.woDespatchDate)}</span>
                    </div>
                    <div>
                      <span className="block text-gray-500 mb-1">Quantity</span>
                      <span className="font-medium text-sky-700 bg-sky-50 px-2 py-0.5 rounded">{selectedLead.qty}</span>
                    </div>
                    <div className="col-span-2 md:col-span-1">
                      <span className="block text-gray-500 mb-1">Plan Remarks</span>
                      <span className="font-medium text-gray-900 line-clamp-2">{selectedLead.remarks || '-'}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                  <h3 className="text-sm font-semibold text-indigo-800 mb-4 border-b pb-2">{stageName} Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    <div>
                      <label className="block text-[11px] md:text-sm font-medium text-gray-700 mb-0.5 md:mb-1">Actual Date</label>
                      <input
                        type="date"
                        value={formData.actualDate}
                        onChange={(e) => setFormData({ ...formData, actualDate: e.target.value })}
                        className="w-full border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-[11px] md:text-sm bg-white min-h-[30px] md:min-h-[38px]"
                        required
                      />
                    </div>
                    
                    <div>
                      {isDayNeeds ? (
                        <>
                          <label className="block text-[11px] md:text-sm font-medium text-gray-700 mb-0.5 md:mb-1">Day Need</label>
                          <input
                            type="text"
                            value={formData.dayNeed}
                            onChange={(e) => setFormData({ ...formData, dayNeed: e.target.value })}
                            className="w-full border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-[11px] md:text-sm bg-white min-h-[30px] md:min-h-[38px]"
                            placeholder="e.g. 5 Days"
                            required
                          />
                        </>
                      ) : (
                        <>
                          <label className="block text-[11px] md:text-sm font-medium text-gray-700 mb-0.5 md:mb-1">Status</label>
                          <select
                            value={formData.status}
                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                            className="w-full border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-[11px] md:text-sm bg-white min-h-[30px] md:min-h-[38px]"
                            required
                          >
                            <option value="Completed">Completed</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Delayed">Delayed</option>
                          </select>
                        </>
                      )}
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-[11px] md:text-sm font-medium text-gray-700 mb-0.5 md:mb-1">Remarks (Alphanumeric)</label>
                      <textarea
                        value={formData.remarks}
                        onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                        placeholder="Remarks..."
                        rows="3"
                        className="w-full border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-[11px] md:text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t border-gray-200 mt-6">
                  <button type="button" onClick={() => setShowDispatchModal(false)} className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition font-medium text-sm md:text-base">
                    Cancel
                  </button>
                  <button type="submit" className="flex-1 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold py-2 px-6 rounded-lg hover:from-emerald-600 hover:to-emerald-700 transition shadow-sm text-sm md:text-base flex items-center justify-center gap-2">
                    <Send size={16} /> Save
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* List Container */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm flex flex-col pt-1 mt-2 flex-1 min-h-0 overflow-hidden">
        
        {/* Mobile View */}
        <div className="md:hidden flex flex-col gap-2 p-2 overflow-y-auto flex-1 bg-slate-50/50 pb-2">
          {paginatedLeads.map((lead) => {
            const data = getStageData(lead);
            return (
              <div key={lead.id} className="bg-white rounded-lg border border-indigo-50 shadow-[0_2px_10px_-4px_rgba(79,70,229,0.1)] p-3 relative flex flex-col gap-2 transition-all">
                <div className="flex justify-between items-start border-b border-slate-100 pb-2">
                  <div>
                    <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest block leading-none mb-1">{lead.sn}</span>
                    <h3 className="font-bold text-gray-900 text-sm leading-tight">
                      {lead.buyer}
                    </h3>
                  </div>
                  {activeTab === 'pending' ? (
                    <button 
                      onClick={() => handleOpenDispatch(lead)}
                      className="bg-emerald-100 hover:bg-emerald-200 text-emerald-700 text-[10px] font-bold px-2 py-1 rounded transition uppercase tracking-wider flex items-center gap-1"
                    >
                      <Send size={12} /> Save
                    </button>
                  ) : (
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase ${data.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : data.status === 'Delayed' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                      {isDayNeeds ? data.dayNeed : data.status}
                    </span>
                  )}
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-gray-500 block text-[10px] uppercase tracking-wide">W/O No</span>
                    <span className="font-medium text-gray-800">{lead.woNo}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px] uppercase tracking-wide">Qty</span>
                    <span className="font-medium text-gray-800">{lead.qty}</span>
                  </div>
                  {activeTab === 'history' && (
                    <>
                      <div>
                        <span className="text-gray-500 block text-[10px] uppercase tracking-wide">Actual Date</span>
                        <span className="font-medium text-gray-800">{formatDate(data.actualDate)}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })}

          {filteredLeads.length === 0 && (
            <div className="p-4 text-center text-gray-500 bg-white rounded-xl border border-gray-100 shadow-sm font-medium text-xs">
              No records found.
            </div>
          )}
        </div>

        {/* Desktop View */}
        <div className="hidden md:block overflow-x-auto overflow-y-auto flex-1 min-h-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <table className="w-full relative min-w-max">
            <thead className="bg-gray-50 border-b border-gray-200 sticky top-0 z-10 shadow-sm">
              <tr>
                {activeTab === 'pending' && <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 sticky left-0 bg-gray-50 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)] z-20">Action</th>}
                <th className={`px-4 py-3 text-left text-sm font-semibold text-gray-900 ${activeTab === 'history' ? 'sticky left-0 bg-gray-50 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)] z-20' : ''}`}>Serial No</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Buyer</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">W/O No</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">W/RES Date</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">W/O Date</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">W/O Despatch Date</th>
                <th className="px-4 py-3 text-center text-sm font-semibold text-gray-900">Quantity</th>
                
                {activeTab === 'history' && (
                  <>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-indigo-900 bg-indigo-50/50 border-l border-indigo-100">Actual Date</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-indigo-900 bg-indigo-50/50">
                      {isDayNeeds ? 'Day Need' : 'Status'}
                    </th>
                  </>
                )}
                
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 max-w-[200px]">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {paginatedLeads.map((lead) => {
                const data = getStageData(lead);
                return (
                  <tr key={lead.id} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                    {activeTab === 'pending' && (
                      <td className="px-4 py-3 text-left sticky left-0 bg-white group-hover:bg-gray-50 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)] z-10">
                        <button 
                          onClick={() => handleOpenDispatch(lead)}
                          className="bg-emerald-100 hover:bg-emerald-200 text-emerald-700 text-xs font-bold px-3 py-1.5 rounded transition uppercase tracking-wider flex items-center gap-1.5 whitespace-nowrap"
                        >
                          <Send size={14} /> Action
                        </button>
                      </td>
                    )}
                    <td className={`px-4 py-3 text-left text-sm text-indigo-600 font-bold ${activeTab === 'history' ? 'sticky left-0 bg-white group-hover:bg-gray-50 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)] z-10' : ''}`}>{lead.sn}</td>
                    <td className="px-4 py-3 text-left text-sm text-gray-900 font-medium whitespace-nowrap">{lead.buyer}</td>
                    <td className="px-4 py-3 text-left text-sm text-gray-700 whitespace-nowrap">{lead.woNo}</td>
                    <td className="px-4 py-3 text-left text-sm text-gray-700 whitespace-nowrap">{formatDate(lead.wResDate)}</td>
                    <td className="px-4 py-3 text-left text-sm text-gray-700 whitespace-nowrap">{formatDate(lead.woDate)}</td>
                    <td className="px-4 py-3 text-left text-sm font-medium text-emerald-600 whitespace-nowrap">{formatDate(lead.woDespatchDate)}</td>
                    <td className="px-4 py-3 text-center text-sm font-semibold text-sky-700 bg-sky-50">{lead.qty}</td>
                    
                    {activeTab === 'history' && (
                      <>
                        <td className="px-4 py-3 text-left text-sm text-gray-700 bg-indigo-50/30 border-l border-indigo-100 whitespace-nowrap">{formatDate(data.actualDate)}</td>
                        <td className="px-4 py-3 text-left text-sm text-gray-900 font-medium bg-indigo-50/30 whitespace-nowrap">
                          {isDayNeeds ? (
                            <span className="font-semibold text-indigo-700">{data.dayNeed}</span>
                          ) : (
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${data.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : data.status === 'Delayed' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                              {data.status}
                            </span>
                          )}
                        </td>
                      </>
                    )}
                    
                    <td className="px-4 py-3 text-left text-sm text-gray-500 max-w-[200px] truncate">{activeTab === 'history' && data.remarks ? data.remarks : (lead.remarks || '-')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredLeads.length === 0 && (
            <div className="p-8 text-center text-gray-500 font-medium">
              No records found.
            </div>
          )}
        </div>

        {/* Pagination */}
        <div className="px-2 md:px-4 py-2 border-t border-gray-200 bg-gray-50 flex items-center justify-between gap-2 md:gap-4 rounded-b-lg pb-2 md:pb-3">
          <div className="text-[10px] md:text-sm text-gray-600 flex items-center gap-1.5 md:gap-2 flex-shrink-0">
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="border border-gray-300 rounded-md px-1 md:px-2 py-1 focus:outline-none focus:border-indigo-500 bg-white font-medium text-[10px] md:text-sm shadow-sm"
            >
              <option value={10}>10</option>
              <option value={15}>15</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
            <span className="text-[10px] md:text-sm text-gray-500 whitespace-nowrap font-medium">
              {filteredLeads.length > 0 ? ((currentPage - 1) * itemsPerPage) + 1 : 0}-{Math.min(currentPage * itemsPerPage, filteredLeads.length)} of {filteredLeads.length}
            </span>
          </div>

          <div className="flex gap-1.5 md:gap-2 items-center flex-shrink-0 text-gray-700">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1 md:px-2 md:py-1 border border-gray-300 rounded-md bg-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition shadow-sm flex items-center justify-center text-indigo-600"
            >
              <ChevronLeft size={16} strokeWidth={2.5} />
            </button>
            <div className="flex items-center text-[10px] md:text-sm font-medium whitespace-nowrap text-gray-500">
              Pg {currentPage}/{totalPages || 1}
            </div>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages || totalPages === 0}
              className="p-1 md:px-2 md:py-1 border border-gray-300 rounded-md bg-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition shadow-sm flex items-center justify-center text-indigo-600"
            >
              <ChevronRight size={16} strokeWidth={2.5} />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
