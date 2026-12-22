/* ============================================================
   GLOBAL STATE
   ============================================================ */

let activeFilters = {
  accepting: false,
  verified: false,
  privateRoom: false,
  womenHosted: false,
  noPets: false,
  teaOnly: false
};

let currentHostForRequest = null;
let isHosting = true;
let requestStep = 1;
let renderTimer = null;


let currentLang = 'en';              
let selectedSilkCity = 'baku';       