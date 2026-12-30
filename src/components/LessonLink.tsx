import {Link, useLocation, type LinkProps} from 'react-router-dom';
import {LOCALE} from '../i18n';

export function LessonLink({courseId,day,scene,...props}:LinkProps & {courseId:string,day:number,scene?:number}){
 const {pathname}=useLocation();
 const offer=props.to==='/assinatura' && LOCALE.codigo==='en';
 const contextual=offer && (pathname.startsWith('/gramatica/') || pathname.startsWith('/travel-phrasebook'));
 return <Link {...props} to={contextual?props.to+'#practice/'+courseId+'/'+day+(scene==null?'':'~'+scene)+pathname:props.to} state={offer?{practice:pathname,studyId:courseId,lessonDay:day,scene}:props.state}/>;
}
