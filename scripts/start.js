
window.addEventListener('DOMContentLoaded', () => {
  const startBtn = document.getElementById('startBtn');
  if (startBtn) {
    startBtn.addEventListener('click', () => {
      window.electronAPI.openPage('cake');
    });
  }
});

// document.getElementById("startBtn").addEventListener("click", () => {  
//   const displayArea = document.querySelector(".card-content");

//   // 초기화
//   displayArea.innerHTML = "";

//   if (!message) {
//     const placeholder = document.createElement("h2");
//     placeholder.textContent = "Please enter a message.";
//     displayArea.appendChild(placeholder);
//     return;
//   }

//   // 글자 하나씩 이미지로 변환
//   for (let char of message) {
//     // 공백은 띄어쓰기 이미지 처리 or 건너뛰기
//     if (char === " ") {
//       const space = document.createElement("div");
//       space.style.display = "inline-block";
//       space.style.width = "20px";
//       displayArea.appendChild(space);
//       continue;
//     }

//     const img = document.createElement("img");
//     img.src = `resources/imgs/${char}.png`;  // 예: images/A.png
//     img.alt = char;
//     img.style.height = "50px";
//     img.style.margin = "4px";

//     img.onerror = () => {
//       img.src = "images/default.png";  // 없는 글자 대비용 기본 이미지
//     };

//     displayArea.appendChild(img);
//   }
// });


