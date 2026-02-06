import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from 'src/environments/environment';


export interface answer{
  question: string,
  selectedOption:number | null,
}

export interface questions{
  user: any,
  answer :answer[]
}


@Injectable({
  providedIn: 'root'
})
export class ExamserviceService {
  private postbyIdQuizz = `${environment.apiUrl}/quizzes`;
  
  constructor(private http: HttpClient) { }

  create(submission: any, quizId: string): Observable<any> {
    const url =  `${this.postbyIdQuizz}/${quizId}/submit`;
    // return this.http.post<questions>(url, submission);
    return this.http.post<any>(url, { answers: submission });
  }
}
