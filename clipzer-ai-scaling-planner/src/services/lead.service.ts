import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class LeadService {
  private readonly webhookUrl = 'https://script.google.com/macros/s/AKfycbzqsrRY3EalFq-XW3XreCqK7R81sVL5fT09_zJFVmTBJjdvIr4F-FIVIEgFKbP7BQD3/exec';

  sendLead(name: string, email: string, revenue: string): void {
    try {
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = this.webhookUrl;
      form.target = 'form-submission-iframe'; // Target the hidden iframe
      form.style.display = 'none';

      const createInput = (inputName: string, value: string) => {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = inputName;
        input.value = value;
        return input;
      };

      form.appendChild(createInput('name', name));
      form.appendChild(createInput('email', email));
      form.appendChild(createInput('revenue', revenue));
      
      document.body.appendChild(form);
      form.submit();
      document.body.removeChild(form);

    } catch (error) {
        // This method is very robust and unlikely to fail, but we'll log just in case.
        console.error('Failed to create and submit dynamic form for lead data.', error);
    }
  }
}