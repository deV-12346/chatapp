import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
interface AvatarProps {
    profilePicture?:string;
    fName?:string,
    avatarBadge?:boolean
}
export function AvatarDemo({profilePicture,fName,avatarBadge=false}:AvatarProps) {
  return (
    <Avatar className="w-10 h-10">
      <AvatarImage
        src={profilePicture}
        alt={fName}
        referrerPolicy="no-referrer"
      />
      <AvatarFallback className="bg-gray-400 font-bold">{fName}</AvatarFallback>
      {
        avatarBadge && (
          <AvatarBadge className="bg-green-300 dark:bg-green-400" />
        )
      }
    </Avatar>
  )
}
