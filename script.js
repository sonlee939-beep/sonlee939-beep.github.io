// 1. 初始数据（如果你不想手动改代码，保留这个为空数组即可，全靠 LocalStorage）
// 格式：{ category: "分类名", title: "标题", url: "链接", desc: "描述" }
const defaultData = [
  {
    category: "常用工具",
    title: "GitHub",
    url: "https://github.com",
    desc: "代码托管与协作平台",
  },
  {
    category: "常用工具",
    title: "ChatGPT",
    url: "https://chat.openai.com",
    desc: "AI 助手",
  },
  {
    category: "前端文档",
    title: "MDN Web Docs",
    url: "https://developer.mozilla.org",
    desc: "Web 开发最权威的文档",
  },
  {
    category: "后端文档",
    title: "Go 语言指南",
    url: "https://tour.go-dev.org/welcome/1",
    desc: "Golang 官方交互式教程",
  },
];

// 2. 初始化加载
let linksData = [];

function init() {
  // 优先读取 LocalStorage，如果没有则使用 defaultData
  const storedData = localStorage.getItem("myBookmarks");
  if (storedData) {
    linksData = JSON.parse(storedData);
  } else {
    linksData = defaultData;
  }
  render(linksData);
  updateDataList();
}

// 3. 渲染函数
function render(data) {
  const contentArea = document.getElementById("contentArea");
  contentArea.innerHTML = "";

  // 按分类分组
  const grouped = data.reduce((acc, item) => {
    (acc[item.category] = acc[item.category] || []).push(item);
    return acc;
  }, {});

  // 生成 HTML
  for (const [category, items] of Object.entries(grouped)) {
    const section = document.createElement("div");
    section.className = "category-section";

    section.innerHTML = `
            <h2 class="category-title">${category}</h2>
            <div class="grid">
                ${items
                  .map(
                    (item) => `
                    <a href="${item.url}" target="_blank" class="card">
                        <h3>${item.title}</h3>
                        <p>${item.desc || "暂无描述"}</p>
                    </a>
                `
                  )
                  .join("")}
            </div>
        `;
    contentArea.appendChild(section);
  }
}

// 4. 搜索功能
document.getElementById("searchInput").addEventListener("input", (e) => {
  const keyword = e.target.value.toLowerCase();
  const filtered = linksData.filter(
    (item) =>
      item.title.toLowerCase().includes(keyword) ||
      item.desc.toLowerCase().includes(keyword) ||
      item.category.toLowerCase().includes(keyword)
  );
  render(filtered);
});

// 5. 模态框逻辑
const modal = document.getElementById("modal");
const addBtn = document.getElementById("addBtn");
const closeSpan = document.getElementsByClassName("close")[0];

addBtn.onclick = () => (modal.style.display = "block");
closeSpan.onclick = () => (modal.style.display = "none");
window.onclick = (event) => {
  if (event.target == modal) modal.style.display = "none";
};

// 更新分类下拉提示
function updateDataList() {
  const categories = [...new Set(linksData.map((item) => item.category))];
  const datalist = document.getElementById("catList");
  datalist.innerHTML = categories.map((c) => `<option value="${c}">`).join("");
}

// 6. 添加新链接 (核心逻辑)
document.getElementById("addForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const newItem = {
    category: document.getElementById("catInput").value,
    title: document.getElementById("titleInput").value,
    url: document.getElementById("urlInput").value,
    desc: document.getElementById("descInput").value,
  };

  linksData.push(newItem);

  // 保存到 LocalStorage (实现本地动态化)
  localStorage.setItem("myBookmarks", JSON.stringify(linksData));

  render(linksData);
  updateDataList();
  modal.style.display = "none";
  document.getElementById("addForm").reset();

  alert(
    "链接已添加！注意：这只保存在当前浏览器中。如需永久保存，请点击“导出配置”。"
  );
});

// 7. 导出配置 (实现 GitHub 永久化)
document.getElementById("exportBtn").addEventListener("click", () => {
  const jsonStr = JSON.stringify(linksData, null, 4);
  const exportContent = `// 将此内容替换 script.js 中的 defaultData 数组\nconst defaultData = ${jsonStr};`;

  // 复制到剪贴板
  navigator.clipboard
    .writeText(exportContent)
    .then(() => {
      alert(
        "配置代码已复制到剪贴板！\n\n请打开你的 script.js 文件，替换顶部的 defaultData，然后提交到 GitHub。"
      );
    })
    .catch((err) => {
      console.error("无法复制", err);
      alert("自动复制失败，请在控制台查看数据。");
      console.log(exportContent);
    });
});

// 启动
init();
