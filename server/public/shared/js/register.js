// API Base URL
const API_URL = 'http://localhost:3000/api';

// jQuery ready
$(document).ready(function() {
  
  // jQuery Use #1: Form submission handler
  $('#regForm').on('submit', function(e) {
    e.preventDefault();
    
    // Validate form
    if (!this.checkValidity()) {
      $(this).addClass('was-validated');
      return;
    }
    
    // Get form data
    const formData = {
      firstName: $('input[name="firstName"]').val(),
      lastName: $('input[name="lastName"]').val(),
      dob: $('input[name="dob"]').val(),
      email: $('input[name="email"]').val(),
      phone: $('input[name="phone"]').val(),
      occupation: $('input[name="occupation"]').val(),
      nationality: 'Sri Lankan',
      bloodGroup: $('select[name="bloodGroup"]').val()
    };
    
    // Show loading state - jQuery Use #2: Disable button
    const $submitBtn = $(this).find('button[type="submit"]');
    const originalText = $submitBtn.html();
    $submitBtn.prop('disabled', true)
              .html('<i class="fas fa-spinner fa-spin me-2"></i>Processing...');
    
    // AJAX call to insert citizen
    $.ajax({
      url: `${API_URL}/citizens`,
      method: 'POST',
      contentType: 'application/json',
      data: JSON.stringify(formData),
      success: function(response) {
        if (response.success) {
          // jQuery Use #3: Show/Hide elements
          $('#regForm').hide();
          
          // jQuery Use #4: Update content dynamically
          $('#successMsg').removeClass('d-none')
                         .find('h4')
                         .text(response.data.NDI_ID);
          
          // jQuery Use #5: Smooth scroll to success message
          $('html, body').animate({
            scrollTop: $('#successMsg').offset().top - 100
          }, 500);
          
          // Optional: Send confirmation email/SMS
          console.log('Registration successful:', response.data);
        }
      },
      error: function(xhr, status, error) {
        // Re-enable button
        $submitBtn.prop('disabled', false).html(originalText);
        
        let errorMessage = 'Registration failed. Please try again.';
        if (xhr.responseJSON && xhr.responseJSON.message) {
          errorMessage = xhr.responseJSON.message;
        }
        
        // Show error alert
        showAlert('danger', errorMessage);
      }
    });
  });
  
  // Phone number formatting
  $('input[name="phone"]').on('input', function() {
    let value = $(this).val().replace(/\D/g, '');
    if (value.length > 0 && !value.startsWith('94')) {
      if (value.startsWith('0')) {
        value = '94' + value.substring(1);
      } else {
        value = '94' + value;
      }
    }
    if (value.length > 11) {
      value = value.substring(0, 11);
    }
    $(this).val(value.length > 0 ? '+' + value : '');
  });
  
  // Date validation - prevent future dates
  const today = new Date().toISOString().split('T')[0];
  $('input[name="dob"]').attr('max', today);
  
});

// Helper function to show alerts
function showAlert(type, message) {
  const alertHtml = `
    <div class="alert alert-${type} alert-dismissible fade show mt-3" role="alert">
      <i class="fas fa-exclamation-circle me-2"></i>
      ${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>
  `;
  $('#regForm').before(alertHtml);
  
  // Auto-dismiss after 5 seconds
  setTimeout(function() {
    $('.alert').fadeOut('slow', function() {
      $(this).remove();
    });
  }, 5000);
}