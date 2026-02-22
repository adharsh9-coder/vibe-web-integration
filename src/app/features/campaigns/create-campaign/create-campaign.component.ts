// // create-campaign.component.ts (COMPLETE - Flask + ComfyUI ready)
// import { Component } from '@angular/core';
// import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
// import { CommonModule } from '@angular/common';
// import { HttpClient, HttpClientModule } from '@angular/common/http';
// import { RouterModule } from '@angular/router';
// import { AdService } from './services/prediction';
// // import { AdService } from '../../../services/ad.service';  // Adjust path

// @Component({
//   selector: 'app-create-campaign',
//   standalone: true,
//   imports: [CommonModule, ReactiveFormsModule, HttpClientModule, RouterModule],
//   templateUrl: './create-campaign.component.html',
//   styleUrl: './create-campaign.component.css'
// })
// export class CreateCampaignComponent {
//   campaignForm: FormGroup;
//   productImage: File | null = null;
//   referenceImage: File | null = null;
//   isGenerating = false;
//   generatedImageUrl: string | null = null;
//   errorMessage = '';

//   constructor(
//     private fb: FormBuilder,
//     private adService: AdService  // Your Flask service
//   ) {
//     this.campaignForm = this.fb.group({
//       campaignName: ['', Validators.required],
//       objectives: ['Brand Awareness', Validators.required],
//       duration: ['', Validators.required],
//       brandName: ['', Validators.required],
//       productName: ['', Validators.required],
//       category: ['', Validators.required],
//       price: ['', Validators.required],
//       highlights: ['', Validators.required],
//       ingredients: [''],
//       visuals: ['', Validators.required],
//       ageGroup: ['18–24'],
//       tone: ['Luxury']
//     });
//   }

//   onProductImageSelected(event: any) {
//     const file = event.target.files[0];
//     if (file) {
//       console.log('Product image:', file.name);
//       this.productImage = file;
//     }
//   }

//   onReferenceImageSelected(event: any) {
//     const file = event.target.files[0];
//     if (file) {
//       console.log('Reference image:', file.name);
//       this.referenceImage = file;
//     }
//   }

//   generateCampaign() {
//     console.log('Generate clicked');
//     console.log('Form:', this.campaignForm.value);
    
//     if (this.campaignForm.invalid || !this.productImage) {
//       this.errorMessage = 'Fill required fields & upload product image';
//       return;
//     }

//     this.errorMessage = '';
//     this.isGenerating = true;
//     this.generatedImageUrl = null;

//     const formData = new FormData();
//     // Send form fields for prompt generation
//     formData.append('highlights', this.campaignForm.value.highlights);
//     formData.append('ingredients', this.campaignForm.value.ingredients);
//     formData.append('visuals', this.campaignForm.value.visuals);
//     formData.append('brandName', this.campaignForm.value.brandName);
//     formData.append('productName', this.campaignForm.value.productName);
//     formData.append('productImage', this.productImage);

//     console.log('Sending FormData:', Array.from(formData.keys()));

//     // YOUR PROVEN Flask + ComfyUI pipeline
//     this.adService.generateAd(formData).subscribe({
//       next: (blob: Blob) => {
//         const reader = new FileReader();
//         reader.onload = () => {
//           this.generatedImageUrl = reader.result as string;
//           this.isGenerating = false;
//           console.log('✅ Ad generated!');
//         };
//         reader.readAsDataURL(blob);
//       },
//       error: (err) => {
//         console.error('Error:', err);
//         this.errorMessage = 'Generation failed - check Colab Flask logs';
//         this.isGenerating = false;
//       }
//     });
//   }
// }

// create-campaign.component.ts (FULL - Image + Text + JSON)
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { AdService } from './services/prediction';  // Image Flask (Colab)
import { TextAdService, AdVariation, GenerateAdsResponse } from './services/text-ad.service';  // Text FastAPI (VS Code)

@Component({
  selector: 'app-create-campaign',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HttpClientModule, RouterModule],
  templateUrl: './create-campaign.component.html',
  styleUrl: './create-campaign.component.css'
})
export class CreateCampaignComponent {
  campaignForm: FormGroup;
  productImage: File | null = null;
  isGeneratingImage = false;
  isGeneratingText = false;
  generatedImageUrl: string | null = null;
  textVariations: AdVariation[] = [];
  errorMessage = '';
  textJson: string | null = null;

  constructor(
    private fb: FormBuilder,
    private adService: AdService,      // Image generation (Flask/Colab)
    private textService: TextAdService  // Text generation (FastAPI/VS Code)
  ) {
    this.campaignForm = this.fb.group({
      campaignName: ['', Validators.required],
      objectives: ['Brand Awareness', Validators.required],
      duration: ['', Validators.required],
      brandName: ['', Validators.required],
      productName: ['', Validators.required],
      category: ['', Validators.required],
      price: ['', Validators.required],
      highlights: ['', Validators.required],
      ingredients: [''],
      visuals: ['', Validators.required],
      ageGroup: ['18–24'],
      tone: ['Luxury']
    });
  }

  onProductImageSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      console.log('Product image:', file.name);
      this.productImage = file;
    }
  }

  generateCampaign() {
    console.log('Generate clicked');
    console.log('Form:', this.campaignForm.value);
    
    if (this.campaignForm.invalid || !this.productImage) {
      this.errorMessage = 'Fill required fields & upload product image';
      return;
    }

    this.errorMessage = '';
    this.isGeneratingImage = true;
    this.isGeneratingText = true;
    this.generatedImageUrl = null;
    this.textVariations = [];
    this.textJson = null;

    const formValue = this.campaignForm.value;

    // 1. IMAGE GENERATION (Flask/Colab ComfyUI)
    const imgFormData = new FormData();
    imgFormData.append('highlights', formValue.highlights);
    imgFormData.append('ingredients', formValue.ingredients);
    imgFormData.append('visuals', formValue.visuals);
    imgFormData.append('brandName', formValue.brandName);
    imgFormData.append('productName', formValue.productName);
    imgFormData.append('productImage', this.productImage);

    this.adService.generateAd(imgFormData).subscribe({
      next: (blob: Blob) => {
        const reader = new FileReader();
        reader.onload = () => {
          this.generatedImageUrl = reader.result as string;
          this.isGeneratingImage = false;
          console.log('✅ Image generated!');
        };
        reader.readAsDataURL(blob);
      },
      error: (err) => {
        console.error('Image error:', err);
        this.errorMessage = 'Image generation failed (Colab)';
        this.isGeneratingImage = false;
      }
    });

    // 2. TEXT GENERATION (FastAPI/VS Code)
    const textPayload = {
      platform: formValue.objectives === 'Brand Awareness' ? 'Instagram' : 'Meta Ads',
      objective: formValue.objectives,
      brand: formValue.brandName,
      product: formValue.productName,
      category: formValue.category,
      price: formValue.price,
      audience: formValue.ageGroup,
      vibe: formValue.tone,
      highlights: formValue.highlights,
      ingredients: formValue.ingredients
    };

    this.textService.generateAds(textPayload).subscribe({
      next: (res: GenerateAdsResponse) => {
        this.textVariations = res.variations || [];
        this.textJson = JSON.stringify(res, null, 2);
        this.isGeneratingText = false;
        console.log('✅ Text ads generated!');
      },
      error: (err) => {
        console.error('Text error:', err);
        this.errorMessage = 'Text generation failed (VS Code FastAPI)';
        this.isGeneratingText = false;
      }
    });

  }
}
