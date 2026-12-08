'use client'
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Mail, Calendar, Briefcase } from "lucide-react"
import { authClient } from "@/lib/auth-client"

export interface UserData {
  id: string | undefined
  name: string | undefined
  email: string | undefined
  emailVerified: boolean | undefined
  createdAt: string | undefined
  updatedAt: string | undefined
  role: string | undefined
  image : string | undefined
}

export default function UserPopover() {
    const session = authClient.useSession();
    const user  = (session.data?.user as UserData | undefined) ?? undefined;
    const router = useRouter()

    const handleSignOut = async () => {
    await authClient.signOut();
    router.push('/sign-in');
  };

  const hendleDashboardRedirect = () =>{
    if(user?.role === "ADMIN"){
      router.push('/dashboard/admin')
    } else {
      router.push('/dashboard/user')
    }
  }
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="outline" className="flex items-center gap-2 w-fit">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user?.image || ""} alt={user?.name} />
            <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
          </Avatar>
          <span>{user?.name}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="start">
        <div className="p-6">
          {/* Header with Avatar and Status */}
          <div className="flex items-start gap-4 mb-4">
            <div className="relative">
              <Avatar className="h-16 w-16">
                <AvatarImage src={user?.image || ""} alt={user?.name} />
                <AvatarFallback className="text-lg">{user?.name?.charAt(0)}</AvatarFallback>
              </Avatar>
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-lg">{user?.name}</h3>
              <Badge variant="secondary" className="mt-2">
                {user?.role}
              </Badge>
            </div>
          </div>

          <Separator className="my-4" />

          {/* User Details */}
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">{user?.email}</span>
            </div>
            
            <div className="flex items-center gap-3 text-sm">
              <Briefcase className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">{user?.role}</span>
            </div>
            
            <div className="flex items-center gap-3 text-sm">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Joined {user?.createdAt?.toString().split('T')[0]}</span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t p-4 flex gap-2">
          <Button variant="outline" size="sm" className="flex-1" onClick={hendleDashboardRedirect}>
            Dashboard
          </Button>
          <Button variant="destructive" size="sm" className="flex-1" onClick={handleSignOut}>
            Sign out
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}