import {Link, useLocation, type LinkProps} from 'react-router-dom';
import {LOCALE} from '../i18n';

export function LessonLink({courseId,day,...props}:LinkProps & {courseId:string,day:number}){
 const {pathname}=useLocation();
 const offer=props.to==='/assinatura' && LOCALE.codigo==='en';
 return <Link {...props} state={offer?{practice:pathname,studyId:courseId,lessonDay:day}:props.state}/>;
}
