console.log("App JS Loaded");

window.onload = async () => {
  console.log("Window Loaded");
  await loadModels();
  await loadQuestions();
};
const API_URL =
"https://script.google.com/macros/s/AKfycbyHnoX8dwSVKb2iaN4WxQtAaA9_aJ-Ot_FtWmrzheFLQirTI0THqf-DY-Rs5FSUAbF9rQ/exec";

let modelsData = [];
let questionsData = [];
let reportData = {};

async function loadModels(){

console.log("Loading Models");

const response =
await fetch(
API_URL +
"?action=models"
);

console.log("Response Status:", response.status);

modelsData =
await response.json();

console.log("Models Data:", modelsData);

loadBrands();

}

async function loadQuestions(){

    console.log("Loading Questions");

    const response = await fetch(
        API_URL + "?action=questions"
    );

    console.log(
        "Questions Status:",
        response.status
    );

    const data =
    await response.json();

    console.log(
        "Questions Data:",
        data
    );

    questionsData = data;

}

function loadBrands(){

const brandSelect =
document.getElementById(
"brand"
);

brandSelect.innerHTML =
'<option value="">Select Brand</option>';

const brands =
[...new Set(
modelsData
.slice(1)
.map(row => row[0])
)];

brands.forEach(brand => {

const option =
  document.createElement(
    "option"
  );

option.value =
  brand;

option.textContent =
  brand;

brandSelect.appendChild(
  option
);

});

brandSelect.addEventListener(
"change",
loadModelsDropdown
);

}

function loadModelsDropdown(){

const brand =
document.getElementById(
"brand"
).value;

const modelSelect =
document.getElementById(
"model"
);

modelSelect.innerHTML =
'<option value="">Select Model</option>';

const models =
[...new Set(
modelsData
.slice(1)
.filter(row =>
row[0] === brand
)
.map(row => row[1])
)];

models.forEach(model => {

const option =
  document.createElement(
    "option"
  );

option.value =
  model;

option.textContent =
  model;

modelSelect.appendChild(
  option
);

});

document
.getElementById("year")
.innerHTML =
'<option value="">Select Manufacturing Year</option>';

document
.getElementById("dynamicQuestions")
.innerHTML = "";

modelSelect.addEventListener(
"change",
loadYears
);

}
function loadYears(){

const brand =
document.getElementById(
"brand"
).value;

const model =
document.getElementById(
"model"
).value;

const yearSelect =
document.getElementById(
"year"
);

yearSelect.innerHTML =
'<option value="">Select Manufacturing Year</option>';

const years =
modelsData
.slice(1)
.filter(row =>
row[0] === brand &&
row[1] === model
)
.map(row => row[2]);

years.forEach(year => {

const option =
  document.createElement(
    "option"
  );

option.value =
  year;

option.textContent =
  year;

yearSelect.appendChild(
  option
);

});

yearSelect.addEventListener(
"change",
renderQuestions
);

}

function renderQuestions(){

console.log("renderQuestions called");
console.log("questionsData length:", questionsData.length);
console.log(questionsData);

const brand =
document.getElementById(
"brand"
).value;

const model =
document.getElementById(
"model"
).value;

const container =
document.getElementById(
"dynamicQuestions"
);

container.innerHTML = "";

if(
!brand ||
!model
){
return;
}

const groupedQuestions = {};

questionsData
.slice(1)
.forEach(row => {

  if(
    row[0] === brand &&
    row[1] === model
  ){

    const question =
      row[2];

    const option =
      row[3];

    if(
      !groupedQuestions[
        question
      ]
    ){

      groupedQuestions[
        question
      ] = [];

    }

    groupedQuestions[
      question
    ].push(option);

  }

});

Object.keys(
groupedQuestions
).forEach(question => {

const label =
  document.createElement(
    "label"
  );

label.innerHTML =
  "<strong>" +
  question +
  "</strong>";

const select =
  document.createElement(
    "select"
  );

select.id =
  question.replace(
    /\s+/g,
    "_"
  );

let html =
  '<option value="">Select ' +
  question +
  '</option>';

groupedQuestions[
  question
].forEach(option => {

  html +=
  '<option value="' +
  option +
  '">' +
  option +
  '</option>';

});

select.innerHTML =
  html;

container.appendChild(
  label
);

container.appendChild(
  select
);

});

}

async function saveLead(data){

try{

await fetch(
  API_URL,
  {
    method:"POST",
    body:JSON.stringify(data)
  }
);

}catch(error){

console.log(error);

}

}
async function calculateValue(){

const name =
document
.getElementById("name")
.value
.trim();

const phone =
document
.getElementById("phone")
.value
.trim();

const email =
document
.getElementById("email")
.value
.trim();

const brand =
document
.getElementById("brand")
.value;

const model =
document
.getElementById("model")
.value;

const year =
document
.getElementById("year")
.value;

if(
!name ||
!phone ||
!email ||
!brand ||
!model ||
!year
){

alert(
  "Please complete all fields"
);

return;

}

if(
!/^[0-9]{10}$/.test(phone)
){

alert(
  "Enter valid 10 digit mobile number"
);

return;

}

let baseValue = 0;

let vehicleImage = "";

modelsData
.slice(1)
.forEach(row => {

  if(

    row[0] === brand &&

    row[1] === model &&

    String(row[2]) === String(year)

  ){

    baseValue =
      Number(row[3]);

    vehicleImage =
      row[4] || "";

  }

});

let totalDeduction = 0;

let answers = {};

let breakdownText = "";

let breakdownHtml = "";

questionsData
.slice(1)
.forEach(row => {

  if(

    row[0] === brand &&

    row[1] === model

  ){

    const question =
      row[2];

    const option =
      row[3];

    const deduction =
      Number(row[4]);

    const fieldId =
      question.replace(
        /\s+/g,
        "_"
      );

    const selectedValue =
      document
      .getElementById(fieldId)
      ?.value || "";

    if(
      selectedValue === option
    ){

      totalDeduction +=
        deduction;

      answers[
        question
      ] =
        selectedValue;

      breakdownText +=
        question +
        ": " +
        selectedValue +
        " (-Rs. " +
        deduction.toLocaleString() +
        ")\n";

      breakdownHtml +=
        '<div class="row">' +
        '<span>' +
        question +
        '</span>' +
        '<span class="negative">' +
        '-Rs. ' +
        deduction.toLocaleString() +
        '</span>' +
        '</div>';

    }

  }

});

const finalValue =
Math.max(
baseValue -
totalDeduction,
0
);

const percentage =
baseValue > 0
? Math.round(
(
finalValue /
baseValue
) * 100
)
: 0;

const timestamp =
new Date()
.toLocaleString();

const registrationNumber =
  document.getElementById("registration number").value.trim();

reportData = {

name,
phone,
email,
registrationNumber,
brand,
model,
year,

answers,

breakdown:
  breakdownText,

baseValue,

deduction:
  totalDeduction,

finalValue,

percentage,

timestamp,

vehicleImage

};

await saveLead({

name,
phone,
email,
registrationNumber,

brand,
model,
year,

answers,

breakdown:
  breakdownText,

finalValue,

percentage

});


buildReport(
reportData,
breakdownHtml
);

document.getElementById("result").scrollIntoView({
    behavior: "smooth",
    block: "start"
});
}

function buildReport(
report,
breakdownHtml
){

console.log("REPORT OBJECT:", report);

const whatsappUrl =
"https://wa.me/919508519572";

document.getElementById("result").innerHTML =

'' +

'' +
'<div id="pdfContent">' +
'<div class="report-top">' +
  '<img src="images/rewired-logo.png" class="report-logo">' +
'</div>' +

'<div class="customer-box">' +

  '<h3>Customer Details</h3>' +

  '<p><strong>Name:</strong> ' +
  report.name +
  '</p>' +

  '<p><strong>Phone:</strong> ' +
  report.phone +
  '</p>' +

  '<p><strong>Email:</strong> ' +
  report.email +
  '</p>' +

  '<p><strong>Registration Number:</strong> ' +
'</div>' +

'<div class="vehicle-section pdf-vehicle">' +

  '<div>' +

    '<div class="label">' +
    'ESTIMATED RECOVERY PAYOUT' +
    '</div>' +

    '<div class="big-price">' +
    'Rs. ' +
    report.finalValue.toLocaleString() +
    '</div>' +

    '<div class="vehicle-info">' +
    report.brand + ' ' +
    report.model + ' (' +
    report.year + ')' +
    '</div>' +

  '</div>' +
'<div class="vehicle-image no-pdf">' +
    '<img src="' +
    report.vehicleImage +
    '" alt="Vehicle">' +
  '</div>' +

'</div>' +

'<div class="breakdown">' +

  '<div class="row">' +
    '<span>Base Value</span>' +
    '<span class="positive">Rs. ' +
    report.baseValue.toLocaleString() +
    '</span>' +
  '</div>' +

  breakdownHtml +

  '<hr>' +

  '<div class="row total">' +
    '<span>Total Deductions</span>' +
    '<span>-Rs. ' +
    report.deduction.toLocaleString() +
    '</span>' +
  '</div>' +

  '<div class="row payout">' +
    '<span>Final Payout</span>' +
    '<span>Rs. ' +
    report.finalValue.toLocaleString() +
    '</span>' +
  '</div>' +

'</div>' +

'<div class="timestamp">' +
  'Generated: ' +
  report.timestamp +
'</div>' +

'<div class="disclaimer">' +
  'Disclaimer: Final valuation is subject to physical inspection by Rewired technicians.' +
'</div>' +
'</div>' +   // closes pdfContent
'<button id="downloadPdf" class="pdf-btn">' +
'Download PDF' +
'</button>' +

'<div class="whatsapp-box">' +

'<a href="' + whatsappUrl + '" target="_blank" class="whatsapp-btn">' +
'Connect With Us on WhatsApp' +
'</a>' +

'</div>' +

'';

document
.getElementById("downloadPdf")
.addEventListener(
  "click",
  () => {
    console.log("PDF button clicked");
    generatePDF();
  }
);

} // <-- buildReport ends here


async function generatePDF() {

  const report =
    document.getElementById("pdfContent");

  const canvas =
    await html2canvas(report, {
      scale: 2,
      useCORS: true
    });

  const imgData =
    canvas.toDataURL("image/png");

  const { jsPDF } =
    window.jspdf;

  const pdf =
    new jsPDF(
      "p",
      "mm",
      "a4"
    );

  const pdfWidth =
    pdf.internal.pageSize.getWidth();

  const pageHeight =
pdf.internal.pageSize.getHeight();

pdf.addImage(
imgData,
"PNG",
0,
0,
pdfWidth,
pageHeight
);

  pdf.save(
    "Rewired-EV-Valuation.pdf"
  );

}