import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbCollapseModule, NgbDropdownModule, NgbModal, NgbModalModule, NgbNavModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { SweetAlert2Module } from '@sweetalert2/ngx-sweetalert2';
import { SharedModule } from 'src/app/_metronic/shared/shared.module';
import { CrudModule } from 'src/app/modules/crud/crud.module';
import { QuestionserviceService } from '../question/questionservice.service';
import { Router } from '@angular/router';
import { moduleservice } from '../../module/module.service';

@Component({
  selector: 'app-add-question',
  standalone: true,
  imports: [
    CrudModule,
    SharedModule,
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    NgbCollapseModule,
    NgbDropdownModule,
    NgbNavModule,
    NgbTooltipModule,
    SweetAlert2Module,
    NgbModalModule],
  templateUrl: './add-question.component.html',
  styleUrl: './add-question.component.scss'
})
export class AddQuestionComponent {
  QuestionForm!: FormGroup;
  submitted: boolean
  editid: any
  options: string[] = ["", "", "", ""];
  isLoading = false;
  userId: any
  optionsanswer: any
  moduledata:any;
  inputValuedata: any
  moduleID:any
  selectedAnswers: { optionIndex: number, inputValue: any }[] = [];
  constructor(
    private apiService: QuestionserviceService,
    private cdr: ChangeDetectorRef,
    private fb: FormBuilder,
    private modalService: NgbModal,
    private router: Router,
    private categoryAPi : moduleservice
  ) {
    this.QuestionForm = this.fb.group({
      title: ["", Validators.required],
      startTime: [""],
      module:[""],
      endTime: [""],
      duration: ["", Validators.required],
      createdBy: ["", Validators.required],
      questions: this.fb.array([this.createItem()])
    });
  }

  get itemsArray() {
    return this.QuestionForm.get('questions') as FormArray;
  }

  ngOnInit(): void {
    this.userId = localStorage.getItem('user_id');
    const filteredParams = {}
    this.categoryAPi.get(filteredParams).subscribe(
      response => {
        this.moduledata = response?.data
        console.log("response==>", this.moduledata )
      }
    )
  }



  getOptionsArray(index: number) {
    return (this.itemsArray.at(index).get('options') as FormArray);
  }

 

  removeItem(index: number): void {
    this.itemsArray.removeAt(index);
  }

  dismiss() {
    this.router.navigate(['/question'])  
  }
  // selectOption(questionIndex: number, optionIndex: number, event: Event) {
  //   const isChecked = (event.target as HTMLInputElement)?.checked;
  //   console.log("isChecked", isChecked)
  //   console.log("questionIndex==>", optionIndex, questionIndex)
  //   if (isChecked) {
  //     const inputValue = this.QuestionForm.value.questions[questionIndex].options[optionIndex];
  //     const inputValues = this.getOptionsArray(questionIndex).at(optionIndex).value as string;
  //     console.log("inputValues===>", inputValues)
  //     this.selectedAnswers.push({ optionIndex, inputValue });
  //     console.log("this.selectedAnswers", this.selectedAnswers)
  //   } else {
  //     this.selectedAnswers = this.selectedAnswers.filter(item => item.optionIndex !== optionIndex);
  //   }
  // }

  selectOption(questionIndex: any, optionIndex: any, event: Event) {
    console.log("t==>", questionIndex, optionIndex, event)
    const isChecked = (event.target as HTMLInputElement)?.checked;
    this.optionsanswer = optionIndex
    console.log("isChecked", isChecked);
    if (isChecked) {
      const optionFormGroup = (this.itemsArray.at(questionIndex) as FormGroup).get('options') as FormArray;
      const optionValuesss = this.getOptionsArray(questionIndex).at(optionIndex).value as string;
      const questionformGroup = (this.itemsArray.at(questionIndex) as FormGroup)
      const inputValue = optionFormGroup.at(optionIndex).value;
      console.log("Input value:", inputValue);
      this.inputValuedata = inputValue
      console.log("optionIndex==?", optionIndex);
      questionformGroup?.get('answer')?.setValue(optionIndex);
      questionformGroup?.get('correctAnswer')?.setValue(inputValue);
      const optionValue = this.options[optionIndex];
      console.log("Option value:", optionValue);
      this.selectedAnswers.push({ optionIndex, inputValue: optionValue });
      console.log("this.selectedAnswers", this.selectedAnswers);
    } else {
      this.selectedAnswers = this.selectedAnswers.filter(item => item.optionIndex !== optionIndex);
    }
  }

  createItem(): FormGroup {
    return this.fb.group({
      content: '',
      options: this.fb.array(this.options.map(option => new FormControl(option))),
      answer: null,
      correctAnswer: '',
      marks: [1],
    });
  }

  addItem(): void {
    this.selectedAnswers = [];
    this.itemsArray.push(this.createItem());
  }

  isOptionSelected(questionIndex: number, optionIndex: number): boolean {
    return this.selectedAnswers.some(item => item.optionIndex === optionIndex);
  }

  getOptionClass(questionIndex: number, optionIndex: number): string {
    return this.isOptionSelected(questionIndex, optionIndex) ? 'selected-option' : '';
  }

  submit() {
    console.log("formValue", this.QuestionForm.value)

    if (this.QuestionForm.value === null) {
      return
    }
    const formData = {
      _id: null as unknown as number,
      title: this.QuestionForm.value.title,
      module :this.QuestionForm.value.module,
      description: this.QuestionForm.value.description,
      createdBy: this.userId,
      questions: this.QuestionForm.value.questions,
      startTime: "",
      endTime: "",
      duration: 60
    }
    this.apiService.create(formData).subscribe({
      next: (res: any) => {
        if (res) {
          this.router.navigate(['/question']);
        }
      },
      error: (e: any) => {
        console.log(e)
      },
    });

  }

}
