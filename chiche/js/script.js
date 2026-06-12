const approvedPostsContainer = document.getElementById('approvedPosts');
const pendingPostsContainer = document.getElementById('pendingPosts');
const adminAlert = document.getElementById('adminAlert');
const pendingPanel = document.getElementById('pendingPanel');
const adminLoginBtn = document.getElementById('adminLogin');
const adminPasswordInput = document.getElementById('adminPassword');
const shareForm = document.getElementById('shareForm');
const photoUrlInput = document.getElementById('photoUrl');
const photoFileInput = document.getElementById('photoFile');

const ADMIN_PASSWORD = 'moto2026';

const sampleApproved = [
  {
    id: 'a1',
    name: 'Carlos',
    model: 'Ducati Panigale V4',
    opinion: 'Potencia pura y diseño premium. Ideal para rutas rápidas.',
    photo: 'images/bike1.svg',
  },
  {
    id: 'a2',
    name: 'María',
    model: 'BMW R1250 GS',
    opinion: 'Perfecta para aventureros que buscan comodidad y tecnología.',
    photo: 'images/bike2.svg',
  },
];

let approvedPosts = [];
let pendingPosts = [];
let adminOpen = false;

function loadPosts() {
  const savedApproved = localStorage.getItem('motosweb-approved');
  const savedPending = localStorage.getItem('motosweb-pending');

  approvedPosts = savedApproved ? JSON.parse(savedApproved) : sampleApproved;
  pendingPosts = savedPending ? JSON.parse(savedPending) : [];
}

function savePosts() {
  localStorage.setItem('motosweb-approved', JSON.stringify(approvedPosts));
  localStorage.setItem('motosweb-pending', JSON.stringify(pendingPosts));
}

function renderPosts() {
  approvedPostsContainer.innerHTML = approvedPosts.length
    ? approvedPosts.map(createPostCard).join('')
    : '<p class="hint">Aún no hay publicaciones <strong>aprobadas</strong>.</p>';

  pendingPostsContainer.innerHTML = pendingPosts.length
    ? pendingPosts.map(createPendingCard).join('')
    : '<p class="hint">No hay publicaciones pendientes.</p>';
}

function createPostCard(post) {
  return `
    <article class="post-card">
      <img src="${post.photo}" alt="Foto de ${post.model}" />
      <div class="post-card-content">
        <h4>${post.model}</h4>
        <small>Autor: ${post.name}</small>
        <p>${post.opinion}</p>
      </div>
    </article>
  `;
}

function createPendingCard(post) {
  return `
    <article class="post-card">
      <img src="${post.photo}" alt="Foto pendiente de ${post.model}" />
      <div class="post-card-content">
        <h4>${post.model}</h4>
        <small>Autor: ${post.name}</small>
        <p>${post.opinion}</p>
        <div style="display:flex; gap:.8rem; flex-wrap:wrap; margin-top: 0.75rem;">
          <button type="button" onclick="approvePost('${post.id}')">Aprobar</button>
          <button type="button" class="reject-btn" onclick="rejectPost('${post.id}')">Rechazar</button>
        </div>
      </div>
    </article>
  `;
}

function getFormData() {
  return {
    id: `p-${Date.now()}`,
    name: document.getElementById('userName').value.trim(),
    model: document.getElementById('bikeModel').value.trim(),
    opinion: document.getElementById('userOpinion').value.trim(),
    photo: '',
  };
}

function showAdminPanel(show) {
  adminOpen = show;
  pendingPanel.classList.toggle('hidden', !show);
  adminAlert.textContent = show
    ? 'Panel abierto. Puedes aprobar o rechazar publicaciones pendientes.'
    : 'Debes introducir la contraseña para abrir el panel.';
}

function approvePost(id) {
  const index = pendingPosts.findIndex((post) => post.id === id);
  if (index === -1) return;
  const [approved] = pendingPosts.splice(index, 1);
  approvedPosts.unshift(approved);
  savePosts();
  renderPosts();
}

function rejectPost(id) {
  pendingPosts = pendingPosts.filter((post) => post.id !== id);
  savePosts();
  renderPosts();
}

window.approvePost = approvePost;
window.rejectPost = rejectPost;

shareForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = getFormData();

  if (!data.name || !data.model || !data.opinion) {
    alert('Por favor completa todos los campos requeridos.');
    return;
  }

  const file = photoFileInput.files[0];
  const url = photoUrlInput.value.trim();

  if (file) {
    const reader = new FileReader();
    reader.onload = () => {
      data.photo = reader.result;
      pendingPosts.unshift(data);
      savePosts();
      renderPosts();
      shareForm.reset();
      alert('Tu publicación ha sido enviada para aprobación.');
    };
    reader.readAsDataURL(file);
    return;
  }

  if (url) {
    data.photo = url;
  } else {
    data.photo = 'images/bike3.svg';
  }

  pendingPosts.unshift(data);
  savePosts();
  renderPosts();
  shareForm.reset();
  alert('Tu publicación ha sido enviada para aprobación.');
});

adminLoginBtn.addEventListener('click', () => {
  const value = adminPasswordInput.value.trim();
  if (value === ADMIN_PASSWORD) {
    showAdminPanel(true);
    adminPasswordInput.value = '';
  } else {
    showAdminPanel(false);
    adminAlert.textContent = 'Contraseña incorrecta. Intenta de nuevo.';
  }
});

loadPosts();
renderPosts();
showAdminPanel(false);
