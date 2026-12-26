// Diffuse irradiance atlas for the kitchen, in millimetres. See README.
#include <bits/stdc++.h>
using namespace std;
struct V{
 float x,y,z;
 float& operator[](int a){return (&x)[a];}
 V operator+(V a)const{return {x+a.x,y+a.y,z+a.z};}
 V operator-(V a)const{return {x-a.x,y-a.y,z-a.z};}
 V operator*(float f)const{return {x*f,y*f,z*f};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 V unit()const{return *this*(1.f/sqrtf(dot(*this)+1e-20f));}
};
V lo(V a,V b){return {min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)};}
V hi(V a,V b){return {max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)};}
struct Tri{V p,e,f,c;};
vector<Tri> ts;
struct Node{V a,b;int l=0,r=0,start,count;};
vector<Node> tree;
int split(int l,int r){
 int ix=tree.size();tree.emplace_back();
 Node n; n.a={1e7,1e7,1e7};n.b=n.a*-1;
 V mn=n.a,mx=n.b;
 for(int k=l;k<r;k++){
  auto &t=ts[k];V m=t.p+(t.e+t.f)*.333f;
  mn=lo(mn,m);mx=hi(mx,m);
  n.a=lo(n.a,t.p+lo({},lo(t.e,t.f)));n.b=hi(n.b,t.p+hi({},hi(t.e,t.f)));
 }
 n.start=l;n.count=r-l;
 if(n.count>5){
  V d=mx-mn;int a=(d.x>d.y?0:1);if(d.z>d[a])a=2;
  int m=(r+l)/2;
  nth_element(ts.begin()+l,ts.begin()+m,ts.begin()+r,[a](Tri &x,Tri &y){return x.p[a]*3+x.e[a]+x.f[a]<y.p[a]*3+y.e[a]+y.f[a];});
  n.l=split(l,m);n.r=split(m,r);
 }
 tree[ix]=n;return ix;
}
struct Ray{
 V p,d,inv; float dist;int id;
 inline float bounds(int i){
  Node& n=tree[i];V a=n.a-p,b=n.b-p;
  V l={a.x*inv.x,a.y*inv.y,a.z*inv.z},h={b.x*inv.x,b.y*inv.y,b.z*inv.z};
  V f=lo(l,h),g=hi(l,h);
  float near=max(0.f,max(f.x,max(f.y,f.z))),far=min(dist,min(g.x,min(g.y,g.z)));
  return (near<=far)?near:1e10f;
 }
 void traverse(int i){
  Node &n=tree[i];
  if(n.l){
   int l=n.l,r=n.r;float a=bounds(l),b=bounds(r);
   if(a>b){swap(l,r);swap(a,b);}
   if(a<dist)traverse(l);
   if(b<dist)traverse(r);
   return;
  }
  for(int j=n.start;j<n.start+n.count;j++){
   Tri&t=ts[j];V u=d.cross(t.f); float det=t.e.dot(u);if(abs(det)<1e-7f)continue;
   float invdet=1/det;V v=p-t.p; float s=v.dot(u)*invdet;if(s<0||s>1)continue;
   V w=v.cross(t.e);float q=d.dot(w)*invdet;if(q<0||s+q>1)continue;
   float h=t.f.dot(w)*invdet;if(h>.08f&&h<dist){dist=h;id=j;}
  }
 }
 bool hit(V pt,V dir,float far=15000){
  p=pt;d=dir;inv={1/(d.x+1e-17f),1/(d.y+1e-17f),1/(d.z+1e-17f)};
  dist=far;id=-1;traverse(0);return id>=0;
 }
};
thread_local uint32_t seed;
float rnd(){seed^=seed<<13;seed^=seed>>17;seed^=seed<<5;return float(seed>>8)/16777216;}
float sky(V p,V n){
 V target={-505,965+1360*rnd(),(rnd()<.5?650.f:3420.f)+1320*rnd()};
 V l=target-p;float r=l.dot(l),v=n.dot(l);
 if(v<=0||l.x>0)return 0;
 float w=min(.72f,-l.x*v*(1320*1360*2/3.14159265f)/(r*r));
 Ray ray;float len=sqrtf(r);
 return ray.hit(p,l*(1/len),len)?0:w;
}
// Project warm light through the finite disks of the two pendants and the
// two flush ceiling fixtures. Sample in millimetres, independent of paint.
float fixture(V p,V n,V center,float radius,float strength,int count){
 if(p.y>=center.y)return 0;
 V delta=center-p;float r=delta.dot(delta);
 if(n.dot(delta)<-radius||r>15500000)return 0;
 float total=0, angle=rnd()*6.283185f;
 for(int k=0;k<count;k++){
  float rad=radius*sqrtf((k+rnd())/count),phi=angle+k*2.39996323f;
  V l=delta+V{cosf(phi)*rad,0,sinf(phi)*rad};
  float dist2=l.dot(l),v=n.dot(l);if(v<=0)continue;
  float len=sqrtf(dist2);
  Ray ray;if(ray.hit(p,l*(1/len),len-.6f))continue;
  total+=min(.83f,strength*v*l.y/(dist2*dist2));
 }
 return total/count;
}
struct Sample{float ao,sky,bounce,lamps;};
struct Task{V p,n;int index;};
int main(int argc,char**argv){
 if(argc!=4||atoi(argv[2])<1)return 2;
 ifstream in(argv[1],ios::binary);int spp=atoi(argv[2]);
 Tri t;
 while(in.read((char*)&t,sizeof t)){
  t.e=t.e-t.p;t.f=t.f-t.p;
  V n=t.e.cross(t.f);if(n.dot(n)>1e-7f)ts.push_back(t);
 }
 if(ts.empty())return 3;
 split(0,ts.size());
 int W,H;cin>>W>>H;
 vector<Sample> img(W*H);
 int a,c,u,v,y,z,w,h,x0,y0;
 vector<Task> tasks;
 while(cin>>a>>c>>u>>v>>y>>z>>w>>h>>x0>>y0){
  int axis=abs(a)-1;V n={};n[axis]=a>0?1:-1;
  for(int j=0;j<h;j++)for(int i=0;i<w;i++){
   V p;p[axis]=c;p[axis==0?1:0]=u+(v-u)*(i+.12f)/(w-.76f);p[axis==2?1:2]=y+(z-y)*(j+.12f)/(h-.76f);
   tasks.push_back({p+n*.48f,n,(j+y0)*W+i+x0});
  }
 }
 cerr<<tasks.size()<<" samples x "<<spp<<endl;
 #pragma omp parallel for schedule(dynamic,128)
 for(int i=0;i<(int)tasks.size();i++){
  auto [p,n,ix]=tasks[i];seed=uint32_t(ix+100)*37263713u;
  V t=n.cross(abs(n.y)>.9f?V{1,0,0}:V{0,1,0}),b=t.cross(n);
  float ao=0,sky1=0,bounce=0;Ray ray;
  float angle=rnd()*6.283185f;
  for(int k=0;k<spp;k++){
   float z=(k+rnd())/spp,rad=sqrtf(z),phi=angle+k*2.39996323f;
   V d=t*(cosf(phi)*rad)+b*(sinf(phi)*rad)+n*sqrtf(1-z);
   if(!ray.hit(p,d)){
    ao+=1;sky1+=d.x<0&&p.x+d.x*ray.dist<-540?1:.13;continue;
   }
   float len=ray.dist;
   ao+=1-1/(1+len*len/115600);
   auto &hit=ts[ray.id];V normal=hit.e.cross(hit.f).unit();
   if(normal.dot(d)>0)normal=normal*-1;
   V q=p+d*len+normal*.42;
   float albedo=min(.82f,.12f+hit.c.dot({.19,.51,.07}));
   bounce+=sky(q,normal)*albedo;
  }
  float lamps=fixture(p,n,{1140,1599,3860},45,159000,9)
             +fixture(p,n,{1140,1509,4430},45,159000,9)
             +fixture(p,n,{814,2806,2716},54,484000,7)
             +fixture(p,n,{2885,2806,2716},54,484000,7);
  img[ix]={ao/spp,sky1/spp,bounce/spp,lamps};
 }
 ofstream out(argv[3],ios::binary);out.write((char*)img.data(),img.size()*sizeof(Sample));
}
