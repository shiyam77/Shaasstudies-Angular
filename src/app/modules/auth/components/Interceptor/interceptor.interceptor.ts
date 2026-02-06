import { Injectable, Injector } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';


@Injectable()
export class InterceptorInterceptor implements HttpInterceptor {

  constructor(private injector: Injector,private router: Router) { }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = localStorage.getItem('token');
    const cleanToken = token?.slice(1, -1);
    const clonedRequest = request.clone({ setHeaders: { Authorization: 'Bearer ' + cleanToken } });
    return next.handle(clonedRequest).pipe(
      catchError(error => {
        this.handleError(error); 
        return throwError(error); 
      })
    );
  }

  handleError(error: any) {
    console.log("error",error)
    if (error instanceof HttpErrorResponse && error.status === 401 || error.status === 500) {
      console.log("error",error)
      this.router.navigate(['/login']);
    } else {
      // Handle other errors (optional)
      console.error(error);
    }
  }
}
