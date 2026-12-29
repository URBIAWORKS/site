// Global variables
let timelineData = [];
let projectView = null;
let projectContent = null;
let projectViewOpen = false;
let currentProjectSlug = '';
let scrollPosition = 0;

// DOM elements
const timelineContainer = document.querySelector('.timeline-container');
const entriesContainer = document.querySelector('.entries-container');
const spineElement = document.querySelector('.timeline-spine');

// Initialize the timeline
function initTimeline() {
  // Load timeline data
  fetch('data/timeline.json')
    .then(response => response.json())
    .then(data => {
      timelineData = data;
      renderTimeline();
    })
    .catch(error => console.error('Error loading timeline data:', error));
}

// Render the timeline entries
function renderTimeline() {
  // Clear existing entries
  entriesContainer.innerHTML = '';
  
  // Add entries to the timeline
  timelineData.forEach((entry, index) => {
    const entryElement = createEntryElement(entry, index);
    entriesContainer.appendChild(entryElement);
  });
  
  // Set up event listeners for entries
  setupEntryListeners();
}

// Create a single entry element
function createEntryElement(entry, index) {
  const isEven = index % 2 === 0;
  const entryTile = document.createElement('li');
  entryTile.className = `entry-tile ${isEven ? 'right' : 'left'}`;
  entryTile.dataset.slug = entry.slug;
  
  // Create tick element
  const tick = document.createElement('div');
  tick.className = 'entry-tick';
  
  // Create entry content
  const entryContent = document.createElement('div');
  entryContent.className = 'entry-content';
  
  // Add title and year
  const titleElement = document.createElement('h2');
  titleElement.className = 'entry-title';
  titleElement.textContent = entry.title;
  
  const yearElement = document.createElement('p');
  yearElement.className = 'entry-year';
  yearElement.textContent = entry.year;
  
  // Add thumbnail image
  const imageElement = document.createElement('img');
  imageElement.className = 'entry-image';
  imageElement.src = entry.thumb || `assets/img/thumbs/${entry.slug}_01.webp`;
  imageElement.alt = entry.title;
  imageElement.loading = 'lazy';
  
  // Add text content
  entryContent.appendChild(imageElement);
  entryContent.appendChild(titleElement);
  entryContent.appendChild(yearElement);
  
  // Assemble the tile
  entryTile.appendChild(tick);
  entryTile.appendChild(entryContent);
  
  return entryTile;
}

// Set up event listeners for entries
function setupEntryListeners() {
  const entryTiles = document.querySelectorAll('.entry-tile');
  
  entryTiles.forEach(tile => {
    tile.addEventListener('click', (event) => {
      event.preventDefault();
      
      const slug = tile.dataset.slug;
      openProjectView(slug);
    });
  });
}

// Open project view
function openProjectView(slug) {
  // Save scroll position before opening
  scrollPosition = window.scrollY;
  
  // Set current project slug
  currentProjectSlug = slug;
  
  // Load project data
  fetch(`data/entries/${slug}.json`)
    .then(response => response.json())
    .then(projectData => {
      renderProjectView(projectData);
      showProjectView();
    })
    .catch(error => console.error('Error loading project data:', error));
}

// Render project view content
function renderProjectView(projectData) {
  // Clear existing content
  projectContent.innerHTML = '';
  
  // Create project header
  const projectHeader = document.createElement('div');
  projectHeader.className = 'project-header';
  
  const closeButton = document.createElement('a');
  closeButton.className = 'close-button';
  closeButton.href = '#';
  closeButton.textContent = '✕';
  closeButton.addEventListener('click', (e) => {
    e.preventDefault();
    closeProjectView();
  });
  
  projectHeader.appendChild(closeButton);
  projectContent.appendChild(projectHeader);
  
  // Create project title
  const projectTitle = document.createElement('h1');
  projectTitle.className = 'project-title';
  projectTitle.textContent = projectData.title;
  projectContent.appendChild(projectTitle);
  
  // Create subtitle if it exists
  if (projectData.subtitle) {
    const projectSubtitle = document.createElement('p');
    projectSubtitle.className = 'project-subtitle';
    projectSubtitle.textContent = projectData.subtitle;
    projectContent.appendChild(projectSubtitle);
  }
  
  // Create role if it exists
  if (projectData.role) {
    const projectRole = document.createElement('p');
    projectRole.className = 'project-role';
    projectRole.textContent = projectData.role;
    projectContent.appendChild(projectRole);
  }
  
  // Create body content
  const projectBody = document.createElement('div');
  projectBody.className = 'project-body';
  
  projectData.body.forEach(block => {
    if (block.type === 'text') {
      const textElement = document.createElement('p');
      textElement.className = 'project-text';
      textElement.textContent = block.value;
      projectBody.appendChild(textElement);
    } else if (block.type === 'image') {
      const imageElement = document.createElement('img');
      imageElement.className = 'project-image';
      imageElement.src = block.src;
      imageElement.alt = block.caption || '';
      imageElement.loading = 'lazy';
      
      const imageCaption = document.createElement('p');
      imageCaption.className = 'project-image-caption';
      imageCaption.textContent = block.caption || '';
      
      const imageContainer = document.createElement('div');
      imageContainer.className = 'body-block';
      imageContainer.appendChild(imageElement);
      imageContainer.appendChild(imageCaption);
      
      projectBody.appendChild(imageContainer);
    }
  });
  
  projectContent.appendChild(projectBody);
  
  // Create links if they exist
  if (projectData.links && projectData.links.length > 0) {
    const projectLinks = document.createElement('div');
    projectLinks.className = 'project-links';
    
    projectData.links.forEach(link => {
      const linkElement = document.createElement('a');
      linkElement.href = link.url;
      linkElement.textContent = link.label;
      linkElement.target = '_blank';
      projectLinks.appendChild(linkElement);
    });
    
    projectContent.appendChild(projectLinks);
  }
  
  // Create credits if it exists
  if (projectData.credits) {
    const projectCredits = document.createElement('div');
    projectCredits.className = 'project-credits';
    projectCredits.textContent = projectData.credits;
    projectContent.appendChild(projectCredits);
  }
}

// Show project view
function showProjectView() {
  projectView.classList.add('open');
  projectViewOpen = true;
  document.body.style.overflow = 'hidden';
}

// Close project view
function closeProjectView() {
  projectView.classList.remove('open');
  projectViewOpen = false;
  document.body.style.overflow = 'auto';
  
  // Restore scroll position
  window.scrollTo(0, scrollPosition);
}

// Handle window resize
function handleResize() {
  // Update spine position for mobile
  if (window.innerWidth < 900) {
    spineElement.style.left = '24px';
    spineElement.style.transform = 'none';
  } else {
    spineElement.style.left = '50%';
    spineElement.style.transform = 'translateX(-50%)';
  }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  // Get project view elements
  projectView = document.querySelector('.project-view');
  projectContent = document.querySelector('.project-content');
  
  // Initialize timeline
  initTimeline();
  
  // Set up resize listener
  window.addEventListener('resize', handleResize);
  
  // Handle hash changes
  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.substring(1);
    if (hash && !projectViewOpen) {
      openProjectView(hash);
    } else if (projectViewOpen && !hash) {
      closeProjectView();
    }
  });
  
  // Handle initial hash
  if (window.location.hash.substring(1)) {
    const initialSlug = window.location.hash.substring(1);
    openProjectView(initialSlug);
  }
});

// Handle keyboard navigation
document.addEventListener('keydown', (event) => {
  // Close project view with Escape key
  if (projectViewOpen && event.key === 'Escape') {
    closeProjectView();
  }
});