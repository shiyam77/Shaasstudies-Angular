import { Injectable, OnDestroy } from '@angular/core';
import { Observable, BehaviorSubject, of, Subscription, throwError } from 'rxjs';
import { map, catchError, switchMap, finalize, tap } from 'rxjs/operators';
import { UserModel } from '../models/user.model';
import { AuthModel } from '../models/auth.model';
import { AuthHTTPService } from './auth-http/auth-http.service';
import { environment } from 'src/environments/environment';
import { Router } from '@angular/router';
import { tokenmodel } from '../models/tokenmodel';

export type UserType = UserModel | undefined;

export type UserTypes = { token: any } | null;

@Injectable({
  providedIn: 'root',
})
export class AuthService implements OnDestroy {
  // private fields
  private unsubscribe: Subscription[] = []; // Read more: => https://brianflove.com/2016/12/11/anguar-2-unsubscribe-observables/
  // private authLocalStorageToken = `${environment.appVersion}-${environment.USERDATA_KEY}`;
  private authLocalStorageToken  = 'token';
 

  // public fields
  currentUser$: Observable<UserTypes>;
  currentrole$: Observable<string>;
  isLoading$: Observable<boolean>;
  currentUserSubject: BehaviorSubject<UserTypes>;
  isLoadingSubject: BehaviorSubject<boolean>;

  currentuserRoleSubject : BehaviorSubject<any>;

  get currentUserValue(): UserTypes {
    return this.currentUserSubject.value;
  }

  private isLoggedInSubject = new BehaviorSubject<boolean>(false);
  isLoggedIn$ = this.isLoggedInSubject.asObservable();


  set currentUserValue(user: UserTypes) {
    this.currentUserSubject.next(user);
  }



  constructor(
    private authHttpService: AuthHTTPService,
    private router: Router
  ) {
    this.isLoadingSubject = new BehaviorSubject<boolean>(false);
    this.currentUserSubject = new BehaviorSubject<UserTypes>(null);
    this.currentUser$ = this.currentUserSubject.asObservable();

    this.currentuserRoleSubject= new BehaviorSubject<any>(null);
    this.currentrole$ = this.currentuserRoleSubject.asObservable();

    
    this.isLoading$ = this.isLoadingSubject.asObservable();
    const subscr = this.getUserByToken().subscribe();
    this.unsubscribe.push(subscr);
  }

  // public methods
  login(email: string, password: string): Observable<UserTypes> {
    this.isLoadingSubject.next(true);
    return this.authHttpService.login(email, password).pipe(
      catchError(error => {
        if (error.status === 401 || error.status === !200) {
          // Handle CORS error
          console.error('CORS error:', error);
          return throwError('CORS error occurred');
        } else {
          // Handle other errors
          console.error('HTTP error:', error);
          return throwError('Server error occurred');
        }
      }),
      map((auth: any) => {
        if (auth) {
          this.isLoggedInSubject.next(true);
          localStorage.setItem('user_id', auth?.user?._id);
          localStorage.setItem('role',auth?.user?.role?.name)
          const result = this.setAuthFromLocalStorage(auth?.token);
          return result;
        } else {
          throw new Error('Invalid response format');
        }
      }),
      tap(res => console.log('After map:', res)), // Log data after map
      switchMap(() => this.getUserByToken()),
      finalize(() => this.isLoadingSubject.next(false))
    );
  }

  logout() {
    localStorage.removeItem(this.authLocalStorageToken);
    this.router.navigate(['/auth/login'], {
      queryParams: {},
    });
  }

  getUserByToken(): Observable<UserTypes> {
    const auth = this.getAuthFromLocalStorage();
    if (!auth) {
      return of(null);
    }

    this.isLoadingSubject.next(true);
    const userObject: UserTypes = { token: auth };
    const userrole = localStorage.getItem('role')
    this.currentuserRoleSubject.next(userrole);
    this.currentUserSubject.next(userObject);
    return of(userObject).pipe(
      finalize(() => this.isLoadingSubject.next(false))
    );

    // return this.authHttpService.getUserByToken(auth.authToken).pipe(
    //   map((user: UserType) => {
    //     if (user) {
    //       this.currentUserSubject.next(user);
    //     } else {
    //       this.logout();
    //     }
    //     return user;
    //   }),
    //   finalize(() => this.isLoadingSubject.next(false))
    // );
  }

  // need create new user then login
  // registration(user: UserModel): Observable<any> {
  //   this.isLoadingSubject.next(true);
  //   return this.authHttpService.createUser(user).pipe(
  //     map(() => {
  //       this.isLoadingSubject.next(false);
  //     }),
  //     switchMap(() => this.login(user.email, user.password)),
  //     catchError((err) => {
  //       console.error('err', err);
  //       return of(undefined);
  //     }),
  //     finalize(() => this.isLoadingSubject.next(false))
  //   );
  // }

  forgotPassword(email: string): Observable<boolean> {
    this.isLoadingSubject.next(true);
    return this.authHttpService
      .forgotPassword(email)
      .pipe(finalize(() => this.isLoadingSubject.next(false)));
  }

  // private methods
  private setAuthFromLocalStorage(auth: tokenmodel): boolean {
   
    // store auth authToken/refreshToken/epiresIn in local storage to keep user logged in between page refreshes
    if (auth ) {
      localStorage.setItem(this.authLocalStorageToken, JSON.stringify(auth));
      return true;
      
    }
    return false;
  }

  private getAuthFromLocalStorage(): tokenmodel | undefined {
    try {
      const lsValue = localStorage.getItem(this.authLocalStorageToken);
      if (!lsValue) {
        return undefined;
      }
      const authData = JSON.parse(lsValue);
      return authData;
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  ngOnDestroy() {
    this.unsubscribe.forEach((sb) => sb.unsubscribe());
  }
}
