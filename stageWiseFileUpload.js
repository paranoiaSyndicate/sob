import { LightningElement, api, track } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import getFilesForStage from '@salesforce/apex/OnboardingFileController.getFilesForStage';
import deleteFile from '@salesforce/apex/OnboardingFileController.deleteFile';
import insertFileMetadata from '@salesforce/apex/OnboardingFileController.insertFileMetadata';

export default class StageWiseFileUpload extends LightningElement {
  @api recordId;
  @track files = [];
  @track showUpload = false;

  allowedStages = ['Signed MOU', 'IT Ready', 'Training Complete'];

  _currentStage;
  _hasRendered = false;

  @api
  set currentStage(value) {
    const normalizedStage = value ? value.trim().toLowerCase() : '';
    const matchedStage = this.allowedStages.find(
      stage => stage.toLowerCase() === normalizedStage
    );

    this._currentStage = matchedStage || value || '';
    this.showUpload = !!matchedStage;
    if (this._hasRendered) {
      this.loadFiles();
    }
  }

  get currentStage() {
    return this._currentStage;
  }

  get cardTitle() {
    return `Upload Files for ${this.currentStage || 'Unknown Stage'}`;
  }

  get isValidStage() {
    return this.allowedStages.some(
      stage => stage.toLowerCase() === String(this.currentStage || '').trim().toLowerCase()
    );
  }

  renderedCallback() {
    if (!this._hasRendered && this.recordId && this.currentStage) {
      this._hasRendered = true;
      this.loadFiles();
    }
  }

  loadFiles() {
    if (!this.recordId || !this.currentStage || !this.isValidStage) {
      this.files = [];
      return;
    }

    getFilesForStage({ recordId: this.recordId, stage: this.currentStage })
      .then(result => {
        this.files = result || [];
      })
      .catch(error => {
        this.showToast('Error', 'Error loading files: ' + (error.body?.message || error.message), 'error');
        this.files = [];
      });
  }

  handleUploadFinished(event) {
    const uploadedFiles = event.detail.files;

    Promise.all(
      uploadedFiles.map(file =>
        insertFileMetadata({
          contentDocumentId: file.documentId,
          recordId: this.recordId,
          stage: this.currentStage
        })
      )
    )
      .then(() => {
        this.showToast('Success', 'Files uploaded successfully.', 'success');
        this.loadFiles();
      })
      .catch(error => {
        this.showToast('Error', 'Error uploading files: ' + (error.body?.message || error.message), 'error');
      });
  }

  handleDelete(event) {
    const documentId = event.target.dataset.id;

    deleteFile({
      contentDocumentId: documentId,
      recordId: this.recordId,
      stage: this.currentStage
    })
      .then(() => {
        this.showToast('Success', 'File deleted successfully.', 'success');
        this.loadFiles();
      })
      .catch(error => {
        this.showToast('Error', 'Error deleting file: ' + (error.body?.message || error.message), 'error');
      });
  }

  showToast(title, message, variant) {
    this.dispatchEvent(
      new ShowToastEvent({ title, message, variant })
    );
  }
}