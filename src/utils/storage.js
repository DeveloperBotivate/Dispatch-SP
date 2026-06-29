export const getTodayDate = () => {
  return new Date().toISOString().split('T')[0];
};

export const getLeads = () => {
  const leads = JSON.parse(localStorage.getItem('pcb_leads')) || [];
  
  // Wipe if old schema is found, or if length is not exactly 36 (force refresh for this feature)
  if (leads.length > 0 && (!leads[0].woNo || !leads[0].buyer || leads[0].remarks?.includes('Dummy lead record') || leads[0].currentStage === undefined || leads.length !== 36)) {
    localStorage.removeItem('pcb_leads');
  } else if (leads.length > 0) {
    return leads;
  }
  
  const dummyLeads = [];
  const baseDate = new Date();
  
  // Create 3 dummy records for EACH stage so every page has exactly 3 Pending rows
  let leadCounter = 1;
  for (let stage = 0; stage <= 11; stage++) {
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
        currentStage: stage
      };

      // Populate history for all completed stages up to the current stage
      for (let s = 1; s <= stage; s++) {
        // Default structure
        lead[`stage${s}`] = {
          actualDate: compDateObj.toISOString().split('T')[0],
          status: leadCounter % 2 === 0 ? 'Completed' : 'Delayed',
          remarks: `Stage ${s} completed successfully`,
          timestamp: new Date().toISOString()
        };
        
        // Stage 8 (DayNeeds) uses dayNeed instead of status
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

export const saveLead = (updatedLead) => {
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
