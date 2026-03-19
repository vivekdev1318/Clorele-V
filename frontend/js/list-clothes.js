// List-clothes.js - Handle listing new clothes on the platform

document.addEventListener('DOMContentLoaded', () => {
    setupImageUpload();
    setupFormSubmission();
});

function setupImageUpload() {
    const uploadZone = document.querySelector('[style*="border: 2px dashed"]');
    const imageInput = document.getElementById('imageInput');
    const preview = document.getElementById('imagePreview');

    if (!uploadZone || !imageInput) return;

    uploadZone.addEventListener('click', () => imageInput.click());

    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.style.background = 'var(--light-gray)';
    });

    uploadZone.addEventListener('dragleave', () => {
        uploadZone.style.background = 'transparent';
    });

    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.style.background = 'transparent';
        handleImageFiles(e.dataTransfer.files);
    });

    imageInput.addEventListener('change', (e) => {
        handleImageFiles(e.target.files);
    });
}

function handleImageFiles(files) {
    const preview = document.getElementById('imagePreview');
    let uploadedImages = [];

    Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
            uploadedImages.push(e.target.result);
            displayImagePreview(uploadedImages);
        };
        reader.readAsDataURL(file);
    });
}

function displayImagePreview(images) {
    const preview = document.getElementById('imagePreview');
    preview.innerHTML = images.map((img, index) => `
        <div style="position: relative;">
            <img src="${img}" alt="Preview ${index + 1}" style="width: 100%; height: 150px; object-fit: cover; border-radius: var(--border-radius);">
            <button type="button" onclick="removeImage(${index})" style="position: absolute; top: 5px; right: 5px; background: var(--danger-color); color: white; border: none; width: 28px; height: 28px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center;">
                ×
            </button>
        </div>
    `).join('');
}

function setupFormSubmission() {
    const form = document.getElementById('listClothesForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData(form);
        const images = document.getElementById('imageInput').files;

        if (images.length < 4) {
            showToast('Please upload at least 4 images', 'warning');
            return;
        }

        try {
            const submitBtn = form.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Uploading...';

            // Create FormData for multipart upload
            const uploadData = new FormData();
            uploadData.append('name', formData.get('item-name'));
            uploadData.append('category', formData.get('category'));
            uploadData.append('designer', formData.get('designer'));
            uploadData.append('description', formData.get('description'));
            uploadData.append('size', formData.get('size'));
            uploadData.append('color', formData.get('color'));
            uploadData.append('material', formData.get('material'));
            uploadData.append('condition', formData.get('condition'));
            uploadData.append('occasion', formData.get('occasion'));
            uploadData.append('originalPrice', formData.get('original-price'));
            uploadData.append('pricePerDay', formData.get('2-days-price'));
            uploadData.append('price3Days', formData.get('3-days-price'));
            uploadData.append('price5Days', formData.get('5-days-price'));
            uploadData.append('securityDeposit', formData.get('security-deposit'));

            // Add images
            Array.from(images).forEach(image => {
                uploadData.append('images', image);
            });

            const response = await apiRequest('/products/list', {
                method: 'POST',
                body: uploadData,
                headers: {} // Let browser set Content-Type
            });

            if (response.success) {
                showToast('Item listed successfully!', 'success');
                setTimeout(() => {
                    window.location.href = '/my-listings.html';
                }, 2000);
            }
        } catch (error) {
            showToast(error.message || 'Failed to list item', 'danger');
            submitBtn.disabled = false;
            submitBtn.textContent = 'List Item';
        }
    });
}

function removeImage(index) {
    const input = document.getElementById('imageInput');
    const files = Array.from(input.files);
    files.splice(index, 1);
    
    // Note: FileList is immutable, so we just update preview
    const preview = document.getElementById('imagePreview');
    displayImagePreview(files.map(f => f.name)); // Show file names instead
}
